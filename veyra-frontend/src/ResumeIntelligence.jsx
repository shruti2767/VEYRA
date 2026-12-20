
import { useEffect, useState } from 'react';

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}`;

const JOB_ROLES = [
  'Java Backend Developer',
  'Full Stack Developer',
  'Frontend Developer',
  'Data Analyst',
  'Software Engineer'
];

function ResumeIntelligence({ token }) {
  const [resumes, setResumes] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedRole, setSelectedRole] = useState('Java Backend Developer');

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [analysis, setAnalysis] = useState(null);

  const headers = {
    Authorization: `Bearer ${token}`
  };

  async function loadResumes() {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_URL}/api/resumes`, {
        headers
      });

      if (!response.ok) {
        throw new Error('Unable to load resumes.');
      }

      const data = await response.json();
      setResumes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) {
      loadResumes();
    }
  }, [token]);

  async function uploadResume(event) {
    event.preventDefault();

    if (!selectedFile) {
      setError('Please select a PDF resume.');
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF file. DOCX analysis is not enabled yet.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/api/resumes/upload`, {
        method: 'POST',
        headers,
        body: formData
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Resume upload failed.');
      }

      setSuccess('Resume uploaded successfully.');
      setSelectedFile(null);
      event.target.reset();

      await loadResumes();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function analyzeResume(resume) {
    setAnalysis(null);
    setAnalysisLoading(true);
    setError('');

    try {
      const url =
        `${API_URL}/api/resumes/${resume.id}/analyze` +
        `?jobRole=${encodeURIComponent(selectedRole)}`;

      const response = await fetch(url, {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'ATS analysis failed.');
      }

      const data = await response.json();
      setAnalysis(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setAnalysisLoading(false);
    }
  }

  async function deleteResume(id) {
    if (!window.confirm('Are you sure you want to delete this resume?')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/api/resumes/${id}`, {
        method: 'DELETE',
        headers
      });

      if (!response.ok) {
        throw new Error('Unable to delete resume.');
      }

      setResumes(previous =>
        previous.filter(resume => resume.id !== id)
      );

      if (analysis?.resumeId === id) {
        setAnalysis(null);
      }

      setSuccess('Resume deleted successfully.');

    } catch (err) {
      setError(err.message);
    }
  }

  function getScoreColor(score) {
    if (score >= 70) return '#16865d';
    if (score >= 40) return '#c18a25';
    return '#cf5151';
  }

  return (
    <section className="resume-intelligence-page">

      <div className="profile-intro">
        <p className="eyebrow">CAREER INTELLIGENCE</p>
        <h2>Resume Intelligence</h2>
        <p>
          Upload your resume and evaluate how well it matches
          your selected career role.
        </p>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message" role="status">
          {success}
        </div>
      )}

      {/* UPLOAD SECTION */}

      <div className="profile-form">
        <div className="profile-form-heading">
          <div>
            <span className="form-step-label">UPLOAD RESUME</span>
            <h3>Add your resume</h3>
            <p>Supported format: PDF</p>
          </div>
        </div>

        <form onSubmit={uploadResume}>
          <div className="profile-fields">
            <label className="profile-field profile-field-full">
              <span>Select resume</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={event =>
                  setSelectedFile(event.target.files?.[0] || null)
                }
              />
            </label>
          </div>

          {selectedFile && (
            <p>Selected: {selectedFile.name}</p>
          )}

          <div className="profile-form-footer">
            <p>Your resume will be associated with your account.</p>

            <button
              className="primary-button"
              type="submit"
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Upload Resume'}
            </button>
          </div>
        </form>
      </div>

      {/* RESUME LIST */}

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR DOCUMENTS</p>
            <h2>Uploaded Resumes</h2>
          </div>

          <button
            className="secondary-button"
            type="button"
            onClick={loadResumes}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="loading-message">Loading resumes...</p>
        ) : resumes.length === 0 ? (
          <div className="empty-state">
            <h3>No resumes uploaded yet</h3>
            <p>Upload your first resume to begin analysis.</p>
          </div>
        ) : (
          <div className="content-grid">
            {resumes.map(resume => (
              <article className="panel" key={resume.id}>
                <p className="eyebrow">RESUME DOCUMENT</p>

                <h3>{resume.originalFileName}</h3>

                <p>
                  Resume ID: {resume.id}
                </p>

                <p>
                  Uploaded:{' '}
                  {resume.uploadedAt
                    ? new Date(resume.uploadedAt).toLocaleDateString()
                    : 'N/A'}
                </p>

                <div className="profile-form-footer">
                  <button
                    className="primary-button"
                    type="button"
                    disabled={analysisLoading}
                    onClick={() => analyzeResume(resume)}
                  >
                    Analyze Resume
                  </button>

                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => deleteResume(resume.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ATS ANALYSIS */}

      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ATS EVALUATION</p>
            <h2>Resume ATS Analysis</h2>
          </div>
        </div>

        <div className="profile-form">
          <label className="profile-field">
            <span>Select target job role</span>

            <select
              value={selectedRole}
              onChange={event => {
                setSelectedRole(event.target.value);
                setAnalysis(null);
              }}
            >
              {JOB_ROLES.map(role => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <p>
            Select a role and click Analyze Resume on your uploaded
            document.
          </p>
        </div>
      </section>

      {analysisLoading && (
        <p className="loading-message">
          Analyzing your resume. Please wait...
        </p>
      )}

      {analysis && (
        <section className="section-block">

          <div className="section-heading">
            <div>
              <p className="eyebrow">ANALYSIS RESULTS</p>
              <h2>{analysis.fileName}</h2>
              <p>Target role: {analysis.jobRole}</p>
            </div>
          </div>

          {/* SCORE CARDS */}

          <div className="stats-grid">

            <article className="stat-card">
              <span className="stat-caption">OVERALL ATS SCORE</span>
              <h3
                style={{
                  color: getScoreColor(analysis.atsScore)
                }}
              >
                {analysis.atsScore}/100
              </h3>
              <p>Rule-based estimated score</p>
            </article>

            <article className="stat-card">
              <span className="stat-caption">SKILL MATCH</span>
              <h3>{analysis.skillMatchScore}%</h3>
              <p>Required skills detected</p>
            </article>

            <article className="stat-card">
              <span className="stat-caption">CONTENT SCORE</span>
              <h3>{analysis.contentScore}%</h3>
              <p>Resume structure</p>
            </article>

          </div>

          {/* MATCHED SKILLS */}

          <div className="content-grid">

            <article className="panel">
              <p className="eyebrow">MATCHED SKILLS</p>
              <h2>
                {analysis.matchedSkills?.length || 0} Found
              </h2>

              {analysis.matchedSkills?.length > 0 ? (
                <div className="next-steps">
                  {analysis.matchedSkills.map(skill => (
                    <div className="status-row" key={skill}>
                      <span>{skill}</span>
                      <strong style={{ color: '#16865d' }}>
                        Matched
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No required skills detected.</p>
              )}
            </article>

            {/* MISSING SKILLS */}

            <article className="panel">
              <p className="eyebrow">SKILLS TO IMPROVE</p>
              <h2>
                {analysis.missingSkills?.length || 0} Missing
              </h2>

              {analysis.missingSkills?.length > 0 ? (
                <div className="next-steps">
                  {analysis.missingSkills.map(skill => (
                    <div className="status-row" key={skill}>
                      <span>{skill}</span>
                      <strong style={{ color: '#cf5151' }}>
                        Not detected
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p>All required skills were detected.</p>
              )}
            </article>

          </div>

          {/* CONTENT ANALYSIS */}

          <article className="panel">
            <p className="eyebrow">RESUME STRUCTURE</p>
            <h2>Content Analysis</h2>

            <div className="next-steps">
              {[
                ['Summary', analysis.contentAnalysis?.hasSummary],
                ['Education', analysis.contentAnalysis?.hasEducation],
                ['Experience', analysis.contentAnalysis?.hasExperience],
                ['Projects', analysis.contentAnalysis?.hasProjects],
                ['Skills Section', analysis.contentAnalysis?.hasSkillsSection]
              ].map(([label, present]) => (
                <div className="status-row" key={label}>
                  <span>{label}</span>
                  <strong style={{
                    color: present ? '#16865d' : '#cf5151'
                  }}>
                    {present ? 'Detected' : 'Not detected'}
                  </strong>
                </div>
              ))}
            </div>
          </article>

          {/* SUGGESTIONS */}

          <article className="panel">
            <p className="eyebrow">RECOMMENDATIONS</p>
            <h2>How to improve your resume</h2>

            {analysis.suggestions?.length > 0 ? (
              <div className="next-steps">
                {analysis.suggestions.map((suggestion, index) => (
                  <div className="status-row" key={index}>
                    <span>{index + 1}. {suggestion}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p>No additional suggestions available.</p>
            )}

            <p style={{
              marginTop: '20px',
              fontSize: '13px',
              color: '#777'
            }}>
              {analysis.scoreExplanation}
            </p>
          </article>

        </section>
      )}

    </section>
  );
}

export default ResumeIntelligence;
