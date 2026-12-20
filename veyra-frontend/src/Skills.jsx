import { useEffect, useMemo, useState } from 'react';
import './Skills.css';

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/skills`;
const emptyForm = {
  skillName: '',
  category: 'Programming',
  proficiency: 'Intermediate',
  yearsOfExperience: 0,
};

const categories = [
  'Programming',
  'Frontend',
  'Backend',
  'Database',
  'Cloud & DevOps',
  'Tools',
  'Soft Skills',
];

const proficiencyLevels = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

function Skills({ token }) {

  const [skills, setSkills] = useState([]);

  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');

  const [categoryFilter, setCategoryFilter] = useState('All');

  const request = async (url, options = {}) => {

    const response = await fetch(url, {
      ...options,

      headers: {
        Authorization: `Bearer ${token}`,

        ...(options.body
          ? {
              'Content-Type': 'application/json',
            }
          : {}),

        ...options.headers,
      },
    });

    if (!response.ok) {

      const message = await response.text();

      let errorMessage =
        `Request failed (${response.status}).`;

      try {

        const data = JSON.parse(message);

        errorMessage =
          data.message ||
          data.detail ||
          data.error ||
          errorMessage;

      } catch {

        if (message) {
          errorMessage = message;
        }
      }

      throw new Error(errorMessage);
    }

    if (response.status === 204) {
      return null;
    }

    const contentType =
      response.headers.get('content-type') || '';

    return contentType.includes('application/json')
      ? response.json()
      : null;
  };

  const loadSkills = async () => {

    if (!token) {
      return;
    }

    setLoading(true);
    setError('');

    try {

      const data = await request(API_URL);

      setSkills(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (err) {

      setError(
        err.message ||
        'Could not load your skills.'
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    if (token) {
      loadSkills();
    }

  }, [token]);

  const handleChange = (event) => {

    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError('');
    setSuccess('');
  };

  const resetForm = () => {

    setForm({
      ...emptyForm,
    });

    setEditingId(null);

    setError('');
    setSuccess('');
  };

  const handleSubmit = async (event) => {

    event.preventDefault();

    setError('');
    setSuccess('');

    if (!form.skillName.trim()) {

      setError(
        'Please enter the skill name.'
      );

      return;
    }

    const years =
      Number(form.yearsOfExperience);

    if (
      Number.isNaN(years) ||
      years < 0 ||
      years > 50
    ) {

      setError(
        'Please enter a valid number of years between 0 and 50.'
      );

      return;
    }

    const payload = {
      skillName: form.skillName.trim(),

      category: form.category,

      proficiency: form.proficiency,

      yearsOfExperience: years,
    };

    setSaving(true);

    try {

      if (editingId !== null) {

        await request(
          `${API_URL}/${editingId}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload),
          }
        );

        setSuccess(
          'Skill updated successfully.'
        );

      } else {

        await request(
          API_URL,
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );

        setSuccess(
          'Skill added successfully.'
        );
      }

      setForm({
        ...emptyForm,
      });

      setEditingId(null);

      await loadSkills();

    } catch (err) {

      setError(
        err.message ||
        'Unable to save this skill. Please try again.'
      );

    } finally {

      setSaving(false);
    }
  };

  const handleEdit = (skill) => {

    setEditingId(skill.id);

    setForm({
      skillName: skill.skillName || '',
      category: skill.category || 'Programming',
      proficiency: skill.proficiency || 'Intermediate',
      yearsOfExperience:
        skill.yearsOfExperience ?? 0,
    });

    setError('');
    setSuccess('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      'Are you sure you want to delete this skill?'
    );

    if (!confirmed) {
      return;
    }

    setError('');
    setSuccess('');

    try {

      await request(
        `${API_URL}/${id}`,
        {
          method: 'DELETE',
        }
      );

      setSuccess(
        'Skill deleted successfully.'
      );

      await loadSkills();

    } catch (err) {

      setError(
        err.message ||
        'Could not delete skill.'
      );
    }
  };

  const filteredSkills = useMemo(() => {

    return skills.filter((skill) => {

      const matchesSearch =
        !search.trim() ||
        skill.skillName
          ?.toLowerCase()
          .includes(
            search.trim().toLowerCase()
          );

      const matchesCategory =
        categoryFilter === 'All' ||
        skill.category === categoryFilter;

      return (
        matchesSearch &&
        matchesCategory
      );
    });

  }, [skills, search, categoryFilter]);

  const advancedCount =
    skills.filter(
      (skill) =>
        skill.proficiency === 'Advanced'
    ).length;

  const intermediateCount =
    skills.filter(
      (skill) =>
        skill.proficiency === 'Intermediate'
    ).length;

  const categoryCount =
    new Set(
      skills.map(
        (skill) => skill.category
      )
    ).size;

  const getProficiencyClass = (
    proficiency
  ) => {

    if (proficiency === 'Advanced') {
      return 'advanced';
    }

    if (proficiency === 'Intermediate') {
      return 'intermediate';
    }

    return 'beginner';
  };

  return (
    <div className="skills-page">

      {/* HEADER */}

      <div className="skills-top-header">

        <div>

          <h1>Skills</h1>

          <p>
            Build and maintain your professional
            skill profile. VEYRA uses this data
            to understand your capabilities and
            career readiness.
          </p>

        </div>

        <button
          type="button"
          className="add-skill-top-button"
          onClick={() => {
            resetForm();

            document
              .getElementById('skill-form')
              ?.scrollIntoView({
                behavior: 'smooth',
              });
          }}
        >
          <span>+</span>
          Add Skill
        </button>

      </div>

      {/* MESSAGES */}

      {error && (

        <div className="skills-alert error">

          <div className="alert-icon">
            !
          </div>

          <div>

            <strong>
              Something went wrong
            </strong>

            <p>
              {error}
            </p>

          </div>

          <button
            type="button"
            onClick={() => setError('')}
          >
            ×
          </button>

        </div>
      )}

      {success && (

        <div className="skills-alert success">

          <div className="alert-icon">
            ✓
          </div>

          <div>

            <strong>
              Success
            </strong>

            <p>
              {success}
            </p>

          </div>

          <button
            type="button"
            onClick={() => setSuccess('')}
          >
            ×
          </button>

        </div>
      )}

      {/* STATISTICS */}

      <div className="skills-stat-grid">

        <div className="skill-stat-card">

          <div className="stat-icon blue">
            ✦
          </div>

          <div>

            <span>Total Skills</span>

            <strong>
              {skills.length}
            </strong>

          </div>

        </div>

        <div className="skill-stat-card">

          <div className="stat-icon green">
            ↗
          </div>

          <div>

            <span>Advanced</span>

            <strong>
              {advancedCount}
            </strong>

          </div>

        </div>

        <div className="skill-stat-card">

          <div className="stat-icon cyan">
            ◈
          </div>

          <div>

            <span>Intermediate</span>

            <strong>
              {intermediateCount}
            </strong>

          </div>

        </div>

        <div className="skill-stat-card">

          <div className="stat-icon purple">
            ⌘
          </div>

          <div>

            <span>Categories</span>

            <strong>
              {categoryCount}
            </strong>

          </div>

        </div>

      </div>

      {/* MAIN GRID */}

      <div className="skills-main-grid">

        {/* ADD / EDIT */}

        <section
          className="skills-card"
          id="skill-form"
        >

          <div className="skills-card-header">

            <div>

              <span className="section-label">
                {editingId !== null
                  ? 'EDIT SKILL'
                  : 'ADD NEW SKILL'}
              </span>

              <h2>
                {editingId !== null
                  ? 'Update your skill'
                  : 'Add a professional skill'}
              </h2>

              <p>
                Add skills that represent
                your current capabilities.
              </p>

            </div>

            <div className="header-symbol">
              ✦
            </div>

          </div>

          <form
            className="skills-form"
            onSubmit={handleSubmit}
          >

            <div className="form-group">

              <label>
                Skill name
                <span>*</span>
              </label>

              <input
                type="text"
                name="skillName"
                value={form.skillName}
                onChange={handleChange}
                placeholder="e.g. Java"
                autoComplete="off"
              />

            </div>

            <div className="form-row">

              <div className="form-group">

                <label>
                  Category
                </label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >

                  {categories.map(
                    (category) => (
                      <option
                        key={category}
                        value={category}
                      >
                        {category}
                      </option>
                    )
                  )}

                </select>

              </div>

              <div className="form-group">

                <label>
                  Proficiency
                </label>

                <select
                  name="proficiency"
                  value={form.proficiency}
                  onChange={handleChange}
                >

                  {proficiencyLevels.map(
                    (level) => (
                      <option
                        key={level}
                        value={level}
                      >
                        {level}
                      </option>
                    )
                  )}

                </select>

              </div>

            </div>

            <div className="form-group">

              <label>
                Years of experience
                <span>*</span>
              </label>

              <input
                type="number"
                name="yearsOfExperience"
                min="0"
                max="50"
                step="1"
                value={
                  form.yearsOfExperience
                }
                onChange={handleChange}
                placeholder="e.g. 2"
              />

              <small>
                Enter 0 if you have learned
                the skill but have no
                professional experience yet.
              </small>

            </div>

            <div className="skills-form-actions">

              <button
                type="submit"
                className="save-skill-button"
                disabled={saving}
              >

                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Skill'
                    : 'Add Skill'}

              </button>

              {editingId !== null && (

                <button
                  type="button"
                  className="cancel-skill-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>

              )}

            </div>

          </form>

        </section>

        {/* INTELLIGENCE */}

        <section className="skills-card intelligence-card">

          <div className="skills-card-header">

            <div>

              <span className="section-label">
                VEYRA INTELLIGENCE
              </span>

              <h2>
                Skill Profile
              </h2>

              <p>
                Your skills become part of
                VEYRA's career intelligence
                layer.
              </p>

            </div>

            <div className="header-symbol">
              ◈
            </div>

          </div>

          <div className="intelligence-content">

            <div className="intelligence-item">

              <div className="intelligence-number">
                01
              </div>

              <div>

                <strong>
                  Capability Mapping
                </strong>

                <p>
                  VEYRA maps your skills,
                  categories and proficiency
                  levels to your professional
                  profile.
                </p>

              </div>

            </div>

            <div className="intelligence-item">

              <div className="intelligence-number">
                02
              </div>

              <div>

                <strong>
                  Experience Context
                </strong>

                <p>
                  Years of experience provide
                  additional context for
                  evaluating skill strength.
                </p>

              </div>

            </div>

            <div className="intelligence-item">

              <div className="intelligence-number">
                03
              </div>

              <div>

                <strong>
                  Career Readiness
                </strong>

                <p>
                  These signals will later
                  contribute to career readiness
                  and skill-gap analysis.
                </p>

              </div>

            </div>

          </div>

        </section>

      </div>

      {/* SKILL LIBRARY */}

      <section className="skills-library-card">

        <div className="library-header">

          <div>

            <span className="section-label">
              YOUR SKILL LIBRARY
            </span>

            <h2>
              Saved Skills
            </h2>

            <p>
              Skills currently associated
              with your VEYRA profile.
            </p>

          </div>

          <button
            type="button"
            className="refresh-button"
            onClick={loadSkills}
            disabled={loading}
          >
            ↻ Refresh
          </button>

        </div>

        {/* FILTERS */}

        <div className="skills-filters">

          <div className="search-box">

            <span>⌕</span>

            <input
              type="text"
              placeholder="Search skills..."
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
            />

          </div>

          <select
            value={categoryFilter}
            onChange={(event) =>
              setCategoryFilter(
                event.target.value
              )
            }
          >

            <option value="All">
              All Categories
            </option>

            {categories.map(
              (category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              )
            )}

          </select>

        </div>

        {/* SKILLS */}

        {loading ? (

          <div className="skills-empty-state">

            <div className="loading-spinner"></div>

            <h3>
              Loading your skills...
            </h3>

          </div>

        ) : filteredSkills.length === 0 ? (

          <div className="skills-empty-state">

            <div className="empty-icon">
              ✧
            </div>

            <h3>
              {skills.length === 0
                ? 'No skills added yet'
                : 'No matching skills'}
            </h3>

            <p>
              {skills.length === 0
                ? 'Add your first professional skill using the form above.'
                : 'Try changing your search or category filter.'}
            </p>

          </div>

        ) : (

          <div className="skill-list">

            {filteredSkills.map(
              (skill) => (

                <article
                  className="skill-row"
                  key={skill.id}
                >

                  <div className="skill-row-main">

                    <div className="skill-avatar">
                      {skill.skillName
                        ?.charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>

                      <h3>
                        {skill.skillName}
                      </h3>

                      <span className="skill-category">
                        {skill.category}
                      </span>

                    </div>

                  </div>

                  <div className="skill-experience">

                    <strong>
                      {skill.yearsOfExperience ?? 0}
                    </strong>

                    <span>
                      {Number(
                        skill.yearsOfExperience ?? 0
                      ) === 1
                        ? 'year'
                        : 'years'}
                    </span>

                  </div>

                  <div
                    className={`skill-level ${getProficiencyClass(
                      skill.proficiency
                    )}`}
                  >
                    {skill.proficiency}
                  </div>

                  <div className="skill-row-actions">

                    <button
                      type="button"
                      onClick={() =>
                        handleEdit(skill)
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() =>
                        handleDelete(
                          skill.id
                        )
                      }
                    >
                      Delete
                    </button>

                  </div>

                </article>
              )
            )}

          </div>
        )}

      </section>

    </div>
  );
}

export default Skills;import { useEffect, useMemo, useState } from 'react';
                      import './Skills.css';

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/skills`;
                      const emptyForm = {
                        skillName: '',
                        category: 'Programming',
                        proficiency: 'Intermediate',
                        yearsOfExperience: 0,
                      };

                      const categories = [
                        'Programming',
                        'Frontend',
                        'Backend',
                        'Database',
                        'Cloud & DevOps',
                        'Tools',
                        'Soft Skills',
                      ];

                      const proficiencyLevels = [
                        'Beginner',
                        'Intermediate',
                        'Advanced',
                      ];

                      function Skills({ token }) {

                        const [skills, setSkills] = useState([]);

                        const [form, setForm] = useState(emptyForm);

                        const [editingId, setEditingId] = useState(null);

                        const [loading, setLoading] = useState(true);

                        const [saving, setSaving] = useState(false);

                        const [error, setError] = useState('');

                        const [success, setSuccess] = useState('');

                        const [search, setSearch] = useState('');

                        const [categoryFilter, setCategoryFilter] = useState('All');

                        const request = async (url, options = {}) => {

                          const response = await fetch(url, {
                            ...options,

                            headers: {
                              Authorization: `Bearer ${token}`,

                              ...(options.body
                                ? {
                                    'Content-Type': 'application/json',
                                  }
                                : {}),

                              ...options.headers,
                            },
                          });

                          if (!response.ok) {

                            const message = await response.text();

                            let errorMessage =
                              `Request failed (${response.status}).`;

                            try {

                              const data = JSON.parse(message);

                              errorMessage =
                                data.message ||
                                data.detail ||
                                data.error ||
                                errorMessage;

                            } catch {

                              if (message) {
                                errorMessage = message;
                              }
                            }

                            throw new Error(errorMessage);
                          }

                          if (response.status === 204) {
                            return null;
                          }

                          const contentType =
                            response.headers.get('content-type') || '';

                          return contentType.includes('application/json')
                            ? response.json()
                            : null;
                        };

                        const loadSkills = async () => {

                          if (!token) {
                            return;
                          }

                          setLoading(true);
                          setError('');

                          try {

                            const data = await request(API_URL);

                            setSkills(
                              Array.isArray(data)
                                ? data
                                : []
                            );

                          } catch (err) {

                            setError(
                              err.message ||
                              'Could not load your skills.'
                            );

                          } finally {

                            setLoading(false);
                          }
                        };

                        useEffect(() => {

                          if (token) {
                            loadSkills();
                          }

                        }, [token]);

                        const handleChange = (event) => {

                          const { name, value } = event.target;

                          setForm((previous) => ({
                            ...previous,
                            [name]: value,
                          }));

                          setError('');
                          setSuccess('');
                        };

                        const resetForm = () => {

                          setForm({
                            ...emptyForm,
                          });

                          setEditingId(null);

                          setError('');
                          setSuccess('');
                        };

                        const handleSubmit = async (event) => {

                          event.preventDefault();

                          setError('');
                          setSuccess('');

                          if (!form.skillName.trim()) {

                            setError(
                              'Please enter the skill name.'
                            );

                            return;
                          }

                          const years =
                            Number(form.yearsOfExperience);

                          if (
                            Number.isNaN(years) ||
                            years < 0 ||
                            years > 50
                          ) {

                            setError(
                              'Please enter a valid number of years between 0 and 50.'
                            );

                            return;
                          }

                          const payload = {
                            skillName: form.skillName.trim(),

                            category: form.category,

                            proficiency: form.proficiency,

                            yearsOfExperience: years,
                          };

                          setSaving(true);

                          try {

                            if (editingId !== null) {

                              await request(
                                `${API_URL}/${editingId}`,
                                {
                                  method: 'PUT',
                                  body: JSON.stringify(payload),
                                }
                              );

                              setSuccess(
                                'Skill updated successfully.'
                              );

                            } else {

                              await request(
                                API_URL,
                                {
                                  method: 'POST',
                                  body: JSON.stringify(payload),
                                }
                              );

                              setSuccess(
                                'Skill added successfully.'
                              );
                            }

                            setForm({
                              ...emptyForm,
                            });

                            setEditingId(null);

                            await loadSkills();

                          } catch (err) {

                            setError(
                              err.message ||
                              'Unable to save this skill. Please try again.'
                            );

                          } finally {

                            setSaving(false);
                          }
                        };

                        const handleEdit = (skill) => {

                          setEditingId(skill.id);

                          setForm({
                            skillName: skill.skillName || '',
                            category: skill.category || 'Programming',
                            proficiency: skill.proficiency || 'Intermediate',
                            yearsOfExperience:
                              skill.yearsOfExperience ?? 0,
                          });

                          setError('');
                          setSuccess('');

                          window.scrollTo({
                            top: 0,
                            behavior: 'smooth',
                          });
                        };

                        const handleDelete = async (id) => {

                          const confirmed = window.confirm(
                            'Are you sure you want to delete this skill?'
                          );

                          if (!confirmed) {
                            return;
                          }

                          setError('');
                          setSuccess('');

                          try {

                            await request(
                              `${API_URL}/${id}`,
                              {
                                method: 'DELETE',
                              }
                            );

                            setSuccess(
                              'Skill deleted successfully.'
                            );

                            await loadSkills();

                          } catch (err) {

                            setError(
                              err.message ||
                              'Could not delete skill.'
                            );
                          }
                        };

                        const filteredSkills = useMemo(() => {

                          return skills.filter((skill) => {

                            const matchesSearch =
                              !search.trim() ||
                              skill.skillName
                                ?.toLowerCase()
                                .includes(
                                  search.trim().toLowerCase()
                                );

                            const matchesCategory =
                              categoryFilter === 'All' ||
                              skill.category === categoryFilter;

                            return (
                              matchesSearch &&
                              matchesCategory
                            );
                          });

                        }, [skills, search, categoryFilter]);

                        const advancedCount =
                          skills.filter(
                            (skill) =>
                              skill.proficiency === 'Advanced'
                          ).length;

                        const intermediateCount =
                          skills.filter(
                            (skill) =>
                              skill.proficiency === 'Intermediate'
                          ).length;

                        const categoryCount =
                          new Set(
                            skills.map(
                              (skill) => skill.category
                            )
                          ).size;

                        const getProficiencyClass = (
                          proficiency
                        ) => {

                          if (proficiency === 'Advanced') {
                            return 'advanced';
                          }

                          if (proficiency === 'Intermediate') {
                            return 'intermediate';
                          }

                          return 'beginner';
                        };

                        return (
                          <div className="skills-page">

                            {/* HEADER */}

                            <div className="skills-top-header">

                              <div>

                                <h1>Skills</h1>

                                <p>
                                  Build and maintain your professional
                                  skill profile. VEYRA uses this data
                                  to understand your capabilities and
                                  career readiness.
                                </p>

                              </div>

                              <button
                                type="button"
                                className="add-skill-top-button"
                                onClick={() => {
                                  resetForm();

                                  document
                                    .getElementById('skill-form')
                                    ?.scrollIntoView({
                                      behavior: 'smooth',
                                    });
                                }}
                              >
                                <span>+</span>
                                Add Skill
                              </button>

                            </div>

                            {/* MESSAGES */}

                            {error && (

                              <div className="skills-alert error">

                                <div className="alert-icon">
                                  !
                                </div>

                                <div>

                                  <strong>
                                    Something went wrong
                                  </strong>

                                  <p>
                                    {error}
                                  </p>

                                </div>

                                <button
                                  type="button"
                                  onClick={() => setError('')}
                                >
                                  ×
                                </button>

                              </div>
                            )}

                            {success && (

                              <div className="skills-alert success">

                                <div className="alert-icon">
                                  ✓
                                </div>

                                <div>

                                  <strong>
                                    Success
                                  </strong>

                                  <p>
                                    {success}
                                  </p>

                                </div>

                                <button
                                  type="button"
                                  onClick={() => setSuccess('')}
                                >
                                  ×
                                </button>

                              </div>
                            )}

                            {/* STATISTICS */}

                            <div className="skills-stat-grid">

                              <div className="skill-stat-card">

                                <div className="stat-icon blue">
                                  ✦
                                </div>

                                <div>

                                  <span>Total Skills</span>

                                  <strong>
                                    {skills.length}
                                  </strong>

                                </div>

                              </div>

                              <div className="skill-stat-card">

                                <div className="stat-icon green">
                                  ↗
                                </div>

                                <div>

                                  <span>Advanced</span>

                                  <strong>
                                    {advancedCount}
                                  </strong>

                                </div>

                              </div>

                              <div className="skill-stat-card">

                                <div className="stat-icon cyan">
                                  ◈
                                </div>

                                <div>

                                  <span>Intermediate</span>

                                  <strong>
                                    {intermediateCount}
                                  </strong>

                                </div>

                              </div>

                              <div className="skill-stat-card">

                                <div className="stat-icon purple">
                                  ⌘
                                </div>

                                <div>

                                  <span>Categories</span>

                                  <strong>
                                    {categoryCount}
                                  </strong>

                                </div>

                              </div>

                            </div>

                            {/* MAIN GRID */}

                            <div className="skills-main-grid">

                              {/* ADD / EDIT */}

                              <section
                                className="skills-card"
                                id="skill-form"
                              >

                                <div className="skills-card-header">

                                  <div>

                                    <span className="section-label">
                                      {editingId !== null
                                        ? 'EDIT SKILL'
                                        : 'ADD NEW SKILL'}
                                    </span>

                                    <h2>
                                      {editingId !== null
                                        ? 'Update your skill'
                                        : 'Add a professional skill'}
                                    </h2>

                                    <p>
                                      Add skills that represent
                                      your current capabilities.
                                    </p>

                                  </div>

                                  <div className="header-symbol">
                                    ✦
                                  </div>

                                </div>

                                <form
                                  className="skills-form"
                                  onSubmit={handleSubmit}
                                >

                                  <div className="form-group">

                                    <label>
                                      Skill name
                                      <span>*</span>
                                    </label>

                                    <input
                                      type="text"
                                      name="skillName"
                                      value={form.skillName}
                                      onChange={handleChange}
                                      placeholder="e.g. Java"
                                      autoComplete="off"
                                    />

                                  </div>

                                  <div className="form-row">

                                    <div className="form-group">

                                      <label>
                                        Category
                                      </label>

                                      <select
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                      >

                                        {categories.map(
                                          (category) => (
                                            <option
                                              key={category}
                                              value={category}
                                            >
                                              {category}
                                            </option>
                                          )
                                        )}

                                      </select>

                                    </div>

                                    <div className="form-group">

                                      <label>
                                        Proficiency
                                      </label>

                                      <select
                                        name="proficiency"
                                        value={form.proficiency}
                                        onChange={handleChange}
                                      >

                                        {proficiencyLevels.map(
                                          (level) => (
                                            <option
                                              key={level}
                                              value={level}
                                            >
                                              {level}
                                            </option>
                                          )
                                        )}

                                      </select>

                                    </div>

                                  </div>

                                  <div className="form-group">

                                    <label>
                                      Years of experience
                                      <span>*</span>
                                    </label>

                                    <input
                                      type="number"
                                      name="yearsOfExperience"
                                      min="0"
                                      max="50"
                                      step="1"
                                      value={
                                        form.yearsOfExperience
                                      }
                                      onChange={handleChange}
                                      placeholder="e.g. 2"
                                    />

                                    <small>
                                      Enter 0 if you have learned
                                      the skill but have no
                                      professional experience yet.
                                    </small>

                                  </div>

                                  <div className="skills-form-actions">

                                    <button
                                      type="submit"
                                      className="save-skill-button"
                                      disabled={saving}
                                    >

                                      {saving
                                        ? 'Saving...'
                                        : editingId !== null
                                          ? 'Update Skill'
                                          : 'Add Skill'}

                                    </button>

                                    {editingId !== null && (

                                      <button
                                        type="button"
                                        className="cancel-skill-button"
                                        onClick={resetForm}
                                        disabled={saving}
                                      >
                                        Cancel
                                      </button>

                                    )}

                                  </div>

                                </form>

                              </section>

                              {/* INTELLIGENCE */}

                              <section className="skills-card intelligence-card">

                                <div className="skills-card-header">

                                  <div>

                                    <span className="section-label">
                                      VEYRA INTELLIGENCE
                                    </span>

                                    <h2>
                                      Skill Profile
                                    </h2>

                                    <p>
                                      Your skills become part of
                                      VEYRA's career intelligence
                                      layer.
                                    </p>

                                  </div>

                                  <div className="header-symbol">
                                    ◈
                                  </div>

                                </div>

                                <div className="intelligence-content">

                                  <div className="intelligence-item">

                                    <div className="intelligence-number">
                                      01
                                    </div>

                                    <div>

                                      <strong>
                                        Capability Mapping
                                      </strong>

                                      <p>
                                        VEYRA maps your skills,
                                        categories and proficiency
                                        levels to your professional
                                        profile.
                                      </p>

                                    </div>

                                  </div>

                                  <div className="intelligence-item">

                                    <div className="intelligence-number">
                                      02
                                    </div>

                                    <div>

                                      <strong>
                                        Experience Context
                                      </strong>

                                      <p>
                                        Years of experience provide
                                        additional context for
                                        evaluating skill strength.
                                      </p>

                                    </div>

                                  </div>

                                  <div className="intelligence-item">

                                    <div className="intelligence-number">
                                      03
                                    </div>

                                    <div>

                                      <strong>
                                        Career Readiness
                                      </strong>

                                      <p>
                                        These signals will later
                                        contribute to career readiness
                                        and skill-gap analysis.
                                      </p>

                                    </div>

                                  </div>

                                </div>

                              </section>

                            </div>

                            {/* SKILL LIBRARY */}

                            <section className="skills-library-card">

                              <div className="library-header">

                                <div>

                                  <span className="section-label">
                                    YOUR SKILL LIBRARY
                                  </span>

                                  <h2>
                                    Saved Skills
                                  </h2>

                                  <p>
                                    Skills currently associated
                                    with your VEYRA profile.
                                  </p>

                                </div>

                                <button
                                  type="button"
                                  className="refresh-button"
                                  onClick={loadSkills}
                                  disabled={loading}
                                >
                                  ↻ Refresh
                                </button>

                              </div>

                              {/* FILTERS */}

                              <div className="skills-filters">

                                <div className="search-box">

                                  <span>⌕</span>

                                  <input
                                    type="text"
                                    placeholder="Search skills..."
                                    value={search}
                                    onChange={(event) =>
                                      setSearch(
                                        event.target.value
                                      )
                                    }
                                  />

                                </div>

                                <select
                                  value={categoryFilter}
                                  onChange={(event) =>
                                    setCategoryFilter(
                                      event.target.value
                                    )
                                  }
                                >

                                  <option value="All">
                                    All Categories
                                  </option>

                                  {categories.map(
                                    (category) => (
                                      <option
                                        key={category}
                                        value={category}
                                      >
                                        {category}
                                      </option>
                                    )
                                  )}

                                </select>

                              </div>

                              {/* SKILLS */}

                              {loading ? (

                                <div className="skills-empty-state">

                                  <div className="loading-spinner"></div>

                                  <h3>
                                    Loading your skills...
                                  </h3>

                                </div>

                              ) : filteredSkills.length === 0 ? (

                                <div className="skills-empty-state">

                                  <div className="empty-icon">
                                    ✧
                                  </div>

                                  <h3>
                                    {skills.length === 0
                                      ? 'No skills added yet'
                                      : 'No matching skills'}
                                  </h3>

                                  <p>
                                    {skills.length === 0
                                      ? 'Add your first professional skill using the form above.'
                                      : 'Try changing your search or category filter.'}
                                  </p>

                                </div>

                              ) : (

                                <div className="skill-list">

                                  {filteredSkills.map(
                                    (skill) => (

                                      <article
                                        className="skill-row"
                                        key={skill.id}
                                      >

                                        <div className="skill-row-main">

                                          <div className="skill-avatar">
                                            {skill.skillName
                                              ?.charAt(0)
                                              .toUpperCase()}
                                          </div>

                                          <div>

                                            <h3>
                                              {skill.skillName}
                                            </h3>

                                            <span className="skill-category">
                                              {skill.category}
                                            </span>

                                          </div>

                                        </div>

                                        <div className="skill-experience">

                                          <strong>
                                            {skill.yearsOfExperience ?? 0}
                                          </strong>

                                          <span>
                                            {Number(
                                              skill.yearsOfExperience ?? 0
                                            ) === 1
                                              ? 'year'
                                              : 'years'}
                                          </span>

                                        </div>

                                        <div
                                          className={`skill-level ${getProficiencyClass(
                                            skill.proficiency
                                          )}`}
                                        >
                                          {skill.proficiency}
                                        </div>

                                        <div className="skill-row-actions">

                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleEdit(skill)
                                            }
                                          >
                                            Edit
                                          </button>

                                          <button
                                            type="button"
                                            className="delete-button"
                                            onClick={() =>
                                              handleDelete(
                                                skill.id
                                              )
                                            }
                                          >
                                            Delete
                                          </button>

                                        </div>

                                      </article>
                                    )
                                  )}

                                </div>
                              )}

                            </section>

                          </div>
                        );
                      }

                      export default Skills; import { useEffect, useMemo, useState } from 'react';
                                             import './Skills.css';

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api/skills`;
                                             const emptyForm = {
                                               skillName: '',
                                               category: 'Programming',
                                               proficiency: 'Intermediate',
                                               yearsOfExperience: 0,
                                             };

                                             const categories = [
                                               'Programming',
                                               'Frontend',
                                               'Backend',
                                               'Database',
                                               'Cloud & DevOps',
                                               'Tools',
                                               'Soft Skills',
                                             ];

                                             const proficiencyLevels = [
                                               'Beginner',
                                               'Intermediate',
                                               'Advanced',
                                             ];

                                             function Skills({ token }) {

                                               const [skills, setSkills] = useState([]);

                                               const [form, setForm] = useState(emptyForm);

                                               const [editingId, setEditingId] = useState(null);

                                               const [loading, setLoading] = useState(true);

                                               const [saving, setSaving] = useState(false);

                                               const [error, setError] = useState('');

                                               const [success, setSuccess] = useState('');

                                               const [search, setSearch] = useState('');

                                               const [categoryFilter, setCategoryFilter] = useState('All');

                                               const request = async (url, options = {}) => {

                                                 const response = await fetch(url, {
                                                   ...options,

                                                   headers: {
                                                     Authorization: `Bearer ${token}`,

                                                     ...(options.body
                                                       ? {
                                                           'Content-Type': 'application/json',
                                                         }
                                                       : {}),

                                                     ...options.headers,
                                                   },
                                                 });

                                                 if (!response.ok) {

                                                   const message = await response.text();

                                                   let errorMessage =
                                                     `Request failed (${response.status}).`;

                                                   try {

                                                     const data = JSON.parse(message);

                                                     errorMessage =
                                                       data.message ||
                                                       data.detail ||
                                                       data.error ||
                                                       errorMessage;

                                                   } catch {

                                                     if (message) {
                                                       errorMessage = message;
                                                     }
                                                   }

                                                   throw new Error(errorMessage);
                                                 }

                                                 if (response.status === 204) {
                                                   return null;
                                                 }

                                                 const contentType =
                                                   response.headers.get('content-type') || '';

                                                 return contentType.includes('application/json')
                                                   ? response.json()
                                                   : null;
                                               };

                                               const loadSkills = async () => {

                                                 if (!token) {
                                                   return;
                                                 }

                                                 setLoading(true);
                                                 setError('');

                                                 try {

                                                   const data = await request(API_URL);

                                                   setSkills(
                                                     Array.isArray(data)
                                                       ? data
                                                       : []
                                                   );

                                                 } catch (err) {

                                                   setError(
                                                     err.message ||
                                                     'Could not load your skills.'
                                                   );

                                                 } finally {

                                                   setLoading(false);
                                                 }
                                               };

                                               useEffect(() => {

                                                 if (token) {
                                                   loadSkills();
                                                 }

                                               }, [token]);

                                               const handleChange = (event) => {

                                                 const { name, value } = event.target;

                                                 setForm((previous) => ({
                                                   ...previous,
                                                   [name]: value,
                                                 }));

                                                 setError('');
                                                 setSuccess('');
                                               };

                                               const resetForm = () => {

                                                 setForm({
                                                   ...emptyForm,
                                                 });

                                                 setEditingId(null);

                                                 setError('');
                                                 setSuccess('');
                                               };

                                               const handleSubmit = async (event) => {

                                                 event.preventDefault();

                                                 setError('');
                                                 setSuccess('');

                                                 if (!form.skillName.trim()) {

                                                   setError(
                                                     'Please enter the skill name.'
                                                   );

                                                   return;
                                                 }

                                                 const years =
                                                   Number(form.yearsOfExperience);

                                                 if (
                                                   Number.isNaN(years) ||
                                                   years < 0 ||
                                                   years > 50
                                                 ) {

                                                   setError(
                                                     'Please enter a valid number of years between 0 and 50.'
                                                   );

                                                   return;
                                                 }

                                                 const payload = {
                                                   skillName: form.skillName.trim(),

                                                   category: form.category,

                                                   proficiency: form.proficiency,

                                                   yearsOfExperience: years,
                                                 };

                                                 setSaving(true);

                                                 try {

                                                   if (editingId !== null) {

                                                     await request(
                                                       `${API_URL}/${editingId}`,
                                                       {
                                                         method: 'PUT',
                                                         body: JSON.stringify(payload),
                                                       }
                                                     );

                                                     setSuccess(
                                                       'Skill updated successfully.'
                                                     );

                                                   } else {

                                                     await request(
                                                       API_URL,
                                                       {
                                                         method: 'POST',
                                                         body: JSON.stringify(payload),
                                                       }
                                                     );

                                                     setSuccess(
                                                       'Skill added successfully.'
                                                     );
                                                   }

                                                   setForm({
                                                     ...emptyForm,
                                                   });

                                                   setEditingId(null);

                                                   await loadSkills();

                                                 } catch (err) {

                                                   setError(
                                                     err.message ||
                                                     'Unable to save this skill. Please try again.'
                                                   );

                                                 } finally {

                                                   setSaving(false);
                                                 }
                                               };

                                               const handleEdit = (skill) => {

                                                 setEditingId(skill.id);

                                                 setForm({
                                                   skillName: skill.skillName || '',
                                                   category: skill.category || 'Programming',
                                                   proficiency: skill.proficiency || 'Intermediate',
                                                   yearsOfExperience:
                                                     skill.yearsOfExperience ?? 0,
                                                 });

                                                 setError('');
                                                 setSuccess('');

                                                 window.scrollTo({
                                                   top: 0,
                                                   behavior: 'smooth',
                                                 });
                                               };

                                               const handleDelete = async (id) => {

                                                 const confirmed = window.confirm(
                                                   'Are you sure you want to delete this skill?'
                                                 );

                                                 if (!confirmed) {
                                                   return;
                                                 }

                                                 setError('');
                                                 setSuccess('');

                                                 try {

                                                   await request(
                                                     `${API_URL}/${id}`,
                                                     {
                                                       method: 'DELETE',
                                                     }
                                                   );

                                                   setSuccess(
                                                     'Skill deleted successfully.'
                                                   );

                                                   await loadSkills();

                                                 } catch (err) {

                                                   setError(
                                                     err.message ||
                                                     'Could not delete skill.'
                                                   );
                                                 }
                                               };

                                               const filteredSkills = useMemo(() => {

                                                 return skills.filter((skill) => {

                                                   const matchesSearch =
                                                     !search.trim() ||
                                                     skill.skillName
                                                       ?.toLowerCase()
                                                       .includes(
                                                         search.trim().toLowerCase()
                                                       );

                                                   const matchesCategory =
                                                     categoryFilter === 'All' ||
                                                     skill.category === categoryFilter;

                                                   return (
                                                     matchesSearch &&
                                                     matchesCategory
                                                   );
                                                 });

                                               }, [skills, search, categoryFilter]);

                                               const advancedCount =
                                                 skills.filter(
                                                   (skill) =>
                                                     skill.proficiency === 'Advanced'
                                                 ).length;

                                               const intermediateCount =
                                                 skills.filter(
                                                   (skill) =>
                                                     skill.proficiency === 'Intermediate'
                                                 ).length;

                                               const categoryCount =
                                                 new Set(
                                                   skills.map(
                                                     (skill) => skill.category
                                                   )
                                                 ).size;

                                               const getProficiencyClass = (
                                                 proficiency
                                               ) => {

                                                 if (proficiency === 'Advanced') {
                                                   return 'advanced';
                                                 }

                                                 if (proficiency === 'Intermediate') {
                                                   return 'intermediate';
                                                 }

                                                 return 'beginner';
                                               };

                                               return (
                                                 <div className="skills-page">

                                                   {/* HEADER */}

                                                   <div className="skills-top-header">

                                                     <div>

                                                       <h1>Skills</h1>

                                                       <p>
                                                         Build and maintain your professional
                                                         skill profile. VEYRA uses this data
                                                         to understand your capabilities and
                                                         career readiness.
                                                       </p>

                                                     </div>

                                                     <button
                                                       type="button"
                                                       className="add-skill-top-button"
                                                       onClick={() => {
                                                         resetForm();

                                                         document
                                                           .getElementById('skill-form')
                                                           ?.scrollIntoView({
                                                             behavior: 'smooth',
                                                           });
                                                       }}
                                                     >
                                                       <span>+</span>
                                                       Add Skill
                                                     </button>

                                                   </div>

                                                   {/* MESSAGES */}

                                                   {error && (

                                                     <div className="skills-alert error">

                                                       <div className="alert-icon">
                                                         !
                                                       </div>

                                                       <div>

                                                         <strong>
                                                           Something went wrong
                                                         </strong>

                                                         <p>
                                                           {error}
                                                         </p>

                                                       </div>

                                                       <button
                                                         type="button"
                                                         onClick={() => setError('')}
                                                       >
                                                         ×
                                                       </button>

                                                     </div>
                                                   )}

                                                   {success && (

                                                     <div className="skills-alert success">

                                                       <div className="alert-icon">
                                                         ✓
                                                       </div>

                                                       <div>

                                                         <strong>
                                                           Success
                                                         </strong>

                                                         <p>
                                                           {success}
                                                         </p>

                                                       </div>

                                                       <button
                                                         type="button"
                                                         onClick={() => setSuccess('')}
                                                       >
                                                         ×
                                                       </button>

                                                     </div>
                                                   )}

                                                   {/* STATISTICS */}

                                                   <div className="skills-stat-grid">

                                                     <div className="skill-stat-card">

                                                       <div className="stat-icon blue">
                                                         ✦
                                                       </div>

                                                       <div>

                                                         <span>Total Skills</span>

                                                         <strong>
                                                           {skills.length}
                                                         </strong>

                                                       </div>

                                                     </div>

                                                     <div className="skill-stat-card">

                                                       <div className="stat-icon green">
                                                         ↗
                                                       </div>

                                                       <div>

                                                         <span>Advanced</span>

                                                         <strong>
                                                           {advancedCount}
                                                         </strong>

                                                       </div>

                                                     </div>

                                                     <div className="skill-stat-card">

                                                       <div className="stat-icon cyan">
                                                         ◈
                                                       </div>

                                                       <div>

                                                         <span>Intermediate</span>

                                                         <strong>
                                                           {intermediateCount}
                                                         </strong>

                                                       </div>

                                                     </div>

                                                     <div className="skill-stat-card">

                                                       <div className="stat-icon purple">
                                                         ⌘
                                                       </div>

                                                       <div>

                                                         <span>Categories</span>

                                                         <strong>
                                                           {categoryCount}
                                                         </strong>

                                                       </div>

                                                     </div>

                                                   </div>

                                                   {/* MAIN GRID */}

                                                   <div className="skills-main-grid">

                                                     {/* ADD / EDIT */}

                                                     <section
                                                       className="skills-card"
                                                       id="skill-form"
                                                     >

                                                       <div className="skills-card-header">

                                                         <div>

                                                           <span className="section-label">
                                                             {editingId !== null
                                                               ? 'EDIT SKILL'
                                                               : 'ADD NEW SKILL'}
                                                           </span>

                                                           <h2>
                                                             {editingId !== null
                                                               ? 'Update your skill'
                                                               : 'Add a professional skill'}
                                                           </h2>

                                                           <p>
                                                             Add skills that represent
                                                             your current capabilities.
                                                           </p>

                                                         </div>

                                                         <div className="header-symbol">
                                                           ✦
                                                         </div>

                                                       </div>

                                                       <form
                                                         className="skills-form"
                                                         onSubmit={handleSubmit}
                                                       >

                                                         <div className="form-group">

                                                           <label>
                                                             Skill name
                                                             <span>*</span>
                                                           </label>

                                                           <input
                                                             type="text"
                                                             name="skillName"
                                                             value={form.skillName}
                                                             onChange={handleChange}
                                                             placeholder="e.g. Java"
                                                             autoComplete="off"
                                                           />

                                                         </div>

                                                         <div className="form-row">

                                                           <div className="form-group">

                                                             <label>
                                                               Category
                                                             </label>

                                                             <select
                                                               name="category"
                                                               value={form.category}
                                                               onChange={handleChange}
                                                             >

                                                               {categories.map(
                                                                 (category) => (
                                                                   <option
                                                                     key={category}
                                                                     value={category}
                                                                   >
                                                                     {category}
                                                                   </option>
                                                                 )
                                                               )}

                                                             </select>

                                                           </div>

                                                           <div className="form-group">

                                                             <label>
                                                               Proficiency
                                                             </label>

                                                             <select
                                                               name="proficiency"
                                                               value={form.proficiency}
                                                               onChange={handleChange}
                                                             >

                                                               {proficiencyLevels.map(
                                                                 (level) => (
                                                                   <option
                                                                     key={level}
                                                                     value={level}
                                                                   >
                                                                     {level}
                                                                   </option>
                                                                 )
                                                               )}

                                                             </select>

                                                           </div>

                                                         </div>

                                                         <div className="form-group">

                                                           <label>
                                                             Years of experience
                                                             <span>*</span>
                                                           </label>

                                                           <input
                                                             type="number"
                                                             name="yearsOfExperience"
                                                             min="0"
                                                             max="50"
                                                             step="1"
                                                             value={
                                                               form.yearsOfExperience
                                                             }
                                                             onChange={handleChange}
                                                             placeholder="e.g. 2"
                                                           />

                                                           <small>
                                                             Enter 0 if you have learned
                                                             the skill but have no
                                                             professional experience yet.
                                                           </small>

                                                         </div>

                                                         <div className="skills-form-actions">

                                                           <button
                                                             type="submit"
                                                             className="save-skill-button"
                                                             disabled={saving}
                                                           >

                                                             {saving
                                                               ? 'Saving...'
                                                               : editingId !== null
                                                                 ? 'Update Skill'
                                                                 : 'Add Skill'}

                                                           </button>

                                                           {editingId !== null && (

                                                             <button
                                                               type="button"
                                                               className="cancel-skill-button"
                                                               onClick={resetForm}
                                                               disabled={saving}
                                                             >
                                                               Cancel
                                                             </button>

                                                           )}

                                                         </div>

                                                       </form>

                                                     </section>

                                                     {/* INTELLIGENCE */}

                                                     <section className="skills-card intelligence-card">

                                                       <div className="skills-card-header">

                                                         <div>

                                                           <span className="section-label">
                                                             VEYRA INTELLIGENCE
                                                           </span>

                                                           <h2>
                                                             Skill Profile
                                                           </h2>

                                                           <p>
                                                             Your skills become part of
                                                             VEYRA's career intelligence
                                                             layer.
                                                           </p>

                                                         </div>

                                                         <div className="header-symbol">
                                                           ◈
                                                         </div>

                                                       </div>

                                                       <div className="intelligence-content">

                                                         <div className="intelligence-item">

                                                           <div className="intelligence-number">
                                                             01
                                                           </div>

                                                           <div>

                                                             <strong>
                                                               Capability Mapping
                                                             </strong>

                                                             <p>
                                                               VEYRA maps your skills,
                                                               categories and proficiency
                                                               levels to your professional
                                                               profile.
                                                             </p>

                                                           </div>

                                                         </div>

                                                         <div className="intelligence-item">

                                                           <div className="intelligence-number">
                                                             02
                                                           </div>

                                                           <div>

                                                             <strong>
                                                               Experience Context
                                                             </strong>

                                                             <p>
                                                               Years of experience provide
                                                               additional context for
                                                               evaluating skill strength.
                                                             </p>

                                                           </div>

                                                         </div>

                                                         <div className="intelligence-item">

                                                           <div className="intelligence-number">
                                                             03
                                                           </div>

                                                           <div>

                                                             <strong>
                                                               Career Readiness
                                                             </strong>

                                                             <p>
                                                               These signals will later
                                                               contribute to career readiness
                                                               and skill-gap analysis.
                                                             </p>

                                                           </div>

                                                         </div>

                                                       </div>

                                                     </section>

                                                   </div>

                                                   {/* SKILL LIBRARY */}

                                                   <section className="skills-library-card">

                                                     <div className="library-header">

                                                       <div>

                                                         <span className="section-label">
                                                           YOUR SKILL LIBRARY
                                                         </span>

                                                         <h2>
                                                           Saved Skills
                                                         </h2>

                                                         <p>
                                                           Skills currently associated
                                                           with your VEYRA profile.
                                                         </p>

                                                       </div>

                                                       <button
                                                         type="button"
                                                         className="refresh-button"
                                                         onClick={loadSkills}
                                                         disabled={loading}
                                                       >
                                                         ↻ Refresh
                                                       </button>

                                                     </div>

                                                     {/* FILTERS */}

                                                     <div className="skills-filters">

                                                       <div className="search-box">

                                                         <span>⌕</span>

                                                         <input
                                                           type="text"
                                                           placeholder="Search skills..."
                                                           value={search}
                                                           onChange={(event) =>
                                                             setSearch(
                                                               event.target.value
                                                             )
                                                           }
                                                         />

                                                       </div>

                                                       <select
                                                         value={categoryFilter}
                                                         onChange={(event) =>
                                                           setCategoryFilter(
                                                             event.target.value
                                                           )
                                                         }
                                                       >

                                                         <option value="All">
                                                           All Categories
                                                         </option>

                                                         {categories.map(
                                                           (category) => (
                                                             <option
                                                               key={category}
                                                               value={category}
                                                             >
                                                               {category}
                                                             </option>
                                                           )
                                                         )}

                                                       </select>

                                                     </div>

                                                     {/* SKILLS */}

                                                     {loading ? (

                                                       <div className="skills-empty-state">

                                                         <div className="loading-spinner"></div>

                                                         <h3>
                                                           Loading your skills...
                                                         </h3>

                                                       </div>

                                                     ) : filteredSkills.length === 0 ? (

                                                       <div className="skills-empty-state">

                                                         <div className="empty-icon">
                                                           ✧
                                                         </div>

                                                         <h3>
                                                           {skills.length === 0
                                                             ? 'No skills added yet'
                                                             : 'No matching skills'}
                                                         </h3>

                                                         <p>
                                                           {skills.length === 0
                                                             ? 'Add your first professional skill using the form above.'
                                                             : 'Try changing your search or category filter.'}
                                                         </p>

                                                       </div>

                                                     ) : (

                                                       <div className="skill-list">

                                                         {filteredSkills.map(
                                                           (skill) => (

                                                             <article
                                                               className="skill-row"
                                                               key={skill.id}
                                                             >

                                                               <div className="skill-row-main">

                                                                 <div className="skill-avatar">
                                                                   {skill.skillName
                                                                     ?.charAt(0)
                                                                     .toUpperCase()}
                                                                 </div>

                                                                 <div>

                                                                   <h3>
                                                                     {skill.skillName}
                                                                   </h3>

                                                                   <span className="skill-category">
                                                                     {skill.category}
                                                                   </span>

                                                                 </div>

                                                               </div>

                                                               <div className="skill-experience">

                                                                 <strong>
                                                                   {skill.yearsOfExperience ?? 0}
                                                                 </strong>

                                                                 <span>
                                                                   {Number(
                                                                     skill.yearsOfExperience ?? 0
                                                                   ) === 1
                                                                     ? 'year'
                                                                     : 'years'}
                                                                 </span>

                                                               </div>

                                                               <div
                                                                 className={`skill-level ${getProficiencyClass(
                                                                   skill.proficiency
                                                                 )}`}
                                                               >
                                                                 {skill.proficiency}
                                                               </div>

                                                               <div className="skill-row-actions">

                                                                 <button
                                                                   type="button"
                                                                   onClick={() =>
                                                                     handleEdit(skill)
                                                                   }
                                                                 >
                                                                   Edit
                                                                 </button>

                                                                 <button
                                                                   type="button"
                                                                   className="delete-button"
                                                                   onClick={() =>
                                                                     handleDelete(
                                                                       skill.id
                                                                     )
                                                                   }
                                                                 >
                                                                   Delete
                                                                 </button>

                                                               </div>

                                                             </article>
                                                           )
                                                         )}

                                                       </div>
                                                     )}

                                                   </section>

                                                 </div>
                                               );
                                             }

                                             export default Skills;