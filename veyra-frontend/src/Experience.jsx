
import { useCallback, useEffect, useState } from 'react';

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/experiences`;

const emptyForm = {
  companyName: '',
  jobTitle: '',
  employmentType: 'Internship',
  location: '',
  startDate: '',
  endDate: '',
  currentlyWorking: false,
  description: '',
};

const normalizeDate = (date) => {
  if (!date) return '';

  const value = String(date).trim();

  const isoMatch = value.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];

  const localMatch = value.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);

  if (localMatch) {
    const [, day, month, year] = localMatch;
    return `${year}-${month}-${day}`;
  }

  return '';
};

const getErrorMessage = (message, fallback) => {
  if (!message) return fallback;

  try {
    const parsed = JSON.parse(message);

    return (
      parsed.message ||
      parsed.detail ||
      parsed.error ||
      parsed.title ||
      fallback
    );
  } catch {
    return message;
  }
};

const openCalendar = (event) => {
  const input = event.currentTarget;

  if (typeof input.showPicker === 'function') {
    try {
      input.showPicker();
    } catch {
      // The native calendar icon remains available if showPicker is blocked.
    }
  }
};

function Experience({ token }) {
  const [experiences, setExperiences] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const request = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const message = await response.text();

      throw new Error(
        getErrorMessage(
          message,
          `Request failed (${response.status}).`
        )
      );
    }

    if (response.status === 204) return null;

    const contentType = response.headers.get('content-type') || '';

    return contentType.includes('application/json')
      ? response.json()
      : null;
  };

  const loadExperiences = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await request(API_URL);
      setExperiences(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Could not load experiences.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadExperiences();
  }, [loadExperiences]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    const nextValue = type === 'checkbox' ? checked : value;

    setForm((previous) => ({
      ...previous,
      [name]: nextValue,
      ...(name === 'currentlyWorking' && checked
        ? { endDate: '' }
        : {}),
    }));

    setFieldErrors((previous) => {
      const updated = { ...previous };
      delete updated[name];

      if (name === 'startDate' || name === 'endDate') {
        delete updated.startDate;
        delete updated.endDate;
      }

      if (name === 'currentlyWorking' && checked) {
        delete updated.endDate;
      }

      return updated;
    });

    setError('');
    setSuccess('');
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFieldErrors({});
    setError('');
    setSuccess('');
  };

  const validateForm = () => {
    const errors = {};

    if (!form.companyName.trim()) {
      errors.companyName = 'Please enter the company name.';
    }

    if (!form.jobTitle.trim()) {
      errors.jobTitle = 'Please enter the job title or role.';
    }

    if (!form.startDate) {
      errors.startDate = 'Please select a start date.';
    }

    if (!form.currentlyWorking && !form.endDate) {
      errors.endDate =
        'Please select an end date or mark that you currently work here.';
    }

    if (
      form.startDate &&
      form.endDate &&
      !form.currentlyWorking &&
      form.endDate < form.startDate
    ) {
      errors.endDate = 'End date cannot be before the start date.';
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!validateForm()) {
      setError('Please correct the highlighted fields.');
      return;
    }

    const payload = {
      ...form,
      companyName: form.companyName.trim(),
      jobTitle: form.jobTitle.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      startDate: normalizeDate(form.startDate),
      endDate: form.currentlyWorking
        ? null
        : normalizeDate(form.endDate),
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        await request(`${API_URL}/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });

        setSuccess('Experience updated successfully.');
      } else {
        await request(API_URL, {
          method: 'POST',
          body: JSON.stringify(payload),
        });

        setSuccess('Experience added successfully.');
      }

      setForm(emptyForm);
      setEditingId(null);
      setFieldErrors({});

      await loadExperiences();
    } catch (err) {
      setError(err.message || 'Could not save experience.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (experience) => {
    setEditingId(experience.id);

    setForm({
      companyName: experience.companyName || '',
      jobTitle: experience.jobTitle || '',
      employmentType: experience.employmentType || 'Internship',
      location: experience.location || '',
      startDate: normalizeDate(experience.startDate),
      endDate: normalizeDate(experience.endDate),
      currentlyWorking: Boolean(experience.currentlyWorking),
      description: experience.description || '',
    });

    setFieldErrors({});
    setError('');
    setSuccess('');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this experience?'
      )
    ) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await request(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      setSuccess('Experience deleted successfully.');

      await loadExperiences();
    } catch (err) {
      setError(err.message || 'Could not delete experience.');
    }
  };

  const formatDate = (date) => {
    const normalized = normalizeDate(date);
    if (!normalized) return '';

    const [year, month, day] = normalized.split('-');

    const parsed = new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );

    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString('en-IN', {
          month: 'short',
          year: 'numeric',
        });
  };

  const inputClass = (fieldName) =>
    fieldErrors[fieldName]
      ? 'experience-input invalid'
      : 'experience-input';

  return (
    <div className="experience-page">
      {/* Scoped layout and date-input fixes */}
      <style>{`
        .experience-page,
        .experience-page * {
          box-sizing: border-box;
        }

        .experience-page {
          width: 100%;
          max-width: 100%;
          min-width: 0;
          overflow-x: hidden;
        }

        .experience-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 24px;
          width: 100%;
          min-width: 0;
        }

        .experience-panel {
          min-width: 0;
          max-width: 100%;
        }

        .experience-form {
          width: 100%;
          min-width: 0;
        }

        .experience-form > label {
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
        }

        .experience-form input:not([type="checkbox"]),
        .experience-form select,
        .experience-form textarea {
          display: block;
          width: 100%;
          max-width: 100%;
          min-width: 0;
        }

        /* Stack start and end dates in separate rows */
        .experience-date-grid {
          display: grid !important;
          grid-template-columns: minmax(0, 1fr) !important;
          gap: 18px !important;
          width: 100%;
          min-width: 0;
        }

        .experience-date-grid label {
          display: flex;
          flex-direction: column;
          width: 100%;
          min-width: 0;
        }

        /* Keep the complete selected date visible */
        .experience-date-grid input[type="date"] {
          width: 100% !important;
          max-width: 100% !important;
          min-width: 0 !important;
          height: 58px;
          padding: 0 14px;
          font-size: 16px !important;
          line-height: normal;
          font-family: inherit;
          overflow: hidden;
          cursor: pointer;
          color-scheme: light;
        }

        .experience-date-grid input[type="date"]::-webkit-calendar-picker-indicator {
          cursor: pointer;
          opacity: 1;
          margin-left: 6px;
        }

        .experience-date-grid input[type="date"]:disabled {
          cursor: not-allowed;
          opacity: 0.55;
        }

        .experience-date-grid input.invalid {
          border-color: #dc2626 !important;
        }

        .experience-field-error {
          display: block;
          margin-top: 6px;
          color: #dc2626;
          font-size: 13px;
          line-height: 1.4;
        }

        .experience-item,
        .experience-item-title {
          min-width: 0;
          overflow-wrap: anywhere;
        }

        @media (max-width: 900px) {
          .experience-layout {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>

      <div className="experience-heading">
        <div>
          <p className="experience-eyebrow">CAREER PROFILE</p>
          <h1>My Experience</h1>
          <p>
            Showcase your internships, work experience, and achievements.
          </p>
        </div>

        <div className="experience-count">
          <strong>{experiences.length}</strong>
          <span>Experiences added</span>
        </div>
      </div>

      {error && (
        <div className="experience-message error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="experience-message success" role="status">
          {success}
        </div>
      )}

      <div className="experience-layout">
        <section className="experience-panel">
          <div className="experience-panel-heading">
            <div>
              <h2>
                {editingId !== null
                  ? 'Edit experience'
                  : 'Add experience'}
              </h2>
              <p>Enter your professional or internship details.</p>
            </div>

            <span className="experience-panel-icon">✦</span>
          </div>

          <form
            onSubmit={handleSubmit}
            className="experience-form"
            noValidate
          >
            <label>
              Company name *
              <input
                className={inputClass('companyName')}
                name="companyName"
                value={form.companyName}
                onChange={handleChange}
                placeholder="e.g. ABC Technologies"
                required
                aria-invalid={Boolean(fieldErrors.companyName)}
              />

              {fieldErrors.companyName && (
                <small className="experience-field-error">
                  {fieldErrors.companyName}
                </small>
              )}
            </label>

            <label>
              Job title / role *
              <input
                className={inputClass('jobTitle')}
                name="jobTitle"
                value={form.jobTitle}
                onChange={handleChange}
                placeholder="e.g. Software Developer Intern"
                required
                aria-invalid={Boolean(fieldErrors.jobTitle)}
              />

              {fieldErrors.jobTitle && (
                <small className="experience-field-error">
                  {fieldErrors.jobTitle}
                </small>
              )}
            </label>

            <label>
              Employment type
              <select
                className="experience-input"
                name="employmentType"
                value={form.employmentType}
                onChange={handleChange}
              >
                <option value="Internship">Internship</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Freelance">Freelance</option>
                <option value="Project">Project</option>
                <option value="Volunteer">Volunteer</option>
              </select>
            </label>

            <label>
              Location
              <input
                className="experience-input"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Pune, India"
              />
            </label>

            {/* Start date gets its own row */}
            <div className="experience-date-grid">
              <label>
                Start date *
                <input
                  className={inputClass('startDate')}
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  onClick={openCalendar}
                  max={
                    !form.currentlyWorking && form.endDate
                      ? form.endDate
                      : undefined
                  }
                  required
                  aria-invalid={Boolean(fieldErrors.startDate)}
                  title="Click to select the start date from the calendar"
                />

                {fieldErrors.startDate && (
                  <small className="experience-field-error">
                    {fieldErrors.startDate}
                  </small>
                )}
              </label>

              {/* End date appears directly below start date */}
              <label>
                End date {!form.currentlyWorking && '*'}
                <input
                  className={inputClass('endDate')}
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  onClick={openCalendar}
                  min={form.startDate || undefined}
                  disabled={form.currentlyWorking}
                  required={!form.currentlyWorking}
                  aria-invalid={Boolean(fieldErrors.endDate)}
                  title="Click to select the end date from the calendar"
                />

                {fieldErrors.endDate && (
                  <small className="experience-field-error">
                    {fieldErrors.endDate}
                  </small>
                )}
              </label>
            </div>

            <label className="experience-checkbox">
              <input
                type="checkbox"
                name="currentlyWorking"
                checked={form.currentlyWorking}
                onChange={handleChange}
              />
              I currently work here
            </label>

            <label>
              Responsibilities and achievements
              <textarea
                className="experience-input"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your responsibilities, projects, and achievements..."
                rows={5}
              />
            </label>

            <div className="experience-form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update experience'
                    : 'Add experience'}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="experience-cancel-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="experience-panel experience-list-panel">
          <div className="experience-panel-heading">
            <div>
              <h2>Your experiences</h2>
              <p>Experience records saved to your profile.</p>
            </div>

            <button
              type="button"
              className="experience-refresh-button"
              onClick={loadExperiences}
              title="Refresh experiences"
              disabled={loading}
            >
              ↻
            </button>
          </div>

          {loading ? (
            <div className="experience-empty">
              <p>Loading experiences...</p>
            </div>
          ) : experiences.length === 0 ? (
            <div className="experience-empty">
              <div className="experience-empty-icon">✧</div>
              <h3>No experiences added yet</h3>
              <p>
                Add your first internship, job, or project experience
                using the form. It will appear here once saved.
              </p>
            </div>
          ) : (
            <div className="experience-items">
              {experiences.map((experience) => (
                <article
                  className="experience-item"
                  key={experience.id}
                >
                  <div className="experience-item-top">
                    <div className="experience-company-icon">▣</div>

                    <div className="experience-item-title">
                      <h3>{experience.jobTitle}</h3>
                      <p>{experience.companyName}</p>
                    </div>
                  </div>

                  <div className="experience-tags">
                    <span>
                      {experience.employmentType || 'Experience'}
                    </span>

                    <span>
                      {formatDate(experience.startDate)}
                      {' – '}
                      {experience.currentlyWorking
                        ? 'Present'
                        : formatDate(experience.endDate) || 'N/A'}
                    </span>
                  </div>

                  {experience.location && (
                    <p className="experience-description">
                      {experience.location}
                    </p>
                  )}

                  {experience.description && (
                    <p className="experience-description">
                      {experience.description}
                    </p>
                  )}

                  <div className="experience-item-actions">
                    <button
                      type="button"
                      onClick={() => handleEdit(experience)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="experience-delete-button"
                      onClick={() => handleDelete(experience.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Experience;