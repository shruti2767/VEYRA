
import { useState, useEffect } from 'react';
import './SkillGapAnalysis.css';

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}`;

function SkillGapAnalysis({ token }) {
  const [jobRoles, setJobRoles] = useState([]);
  const [jobRole, setJobRole] = useState(
    localStorage.getItem('veyraSelectedJobRole') || ''
  );
  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [error, setError] = useState('');

  // LOAD JOB ROLES FROM DATABASE
  useEffect(() => {
    async function fetchJobRoles() {
      setRolesLoading(true);
      setError('');

      try {
        const response = await fetch(
          `${API_URL}/api/skills/job-roles`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error('Unable to load job roles.');
        }

        const data = await response.json();
        setJobRoles(data);

        if (data.length > 0) {
          const savedRole = localStorage.getItem('veyraSelectedJobRole');

          const selectedRole = data.includes(savedRole)
            ? savedRole
            : data[0];

          setJobRole(selectedRole);
          localStorage.setItem('veyraSelectedJobRole', selectedRole);
          window.dispatchEvent(new Event('veyra-job-role-changed'));
        }

      } catch (err) {
        setError(err.message);
      } finally {
        setRolesLoading(false);
      }
    }

    if (token) {
      fetchJobRoles();
    } else {
      setRolesLoading(false);
      setError('Please log in to load job roles.');
    }
  }, [token]);

  // SHARE SELECTED JOB ROLE WITH VEYRA
  function handleJobRoleChange(event) {
    const selectedRole = event.target.value;

    setJobRole(selectedRole);
    setResult(null);
    setError('');

    localStorage.setItem('veyraSelectedJobRole', selectedRole);

    window.dispatchEvent(new Event('veyra-job-role-changed'));
  }

  // ANALYZE SKILL GAP
  async function analyzeGap() {
    if (!jobRole) {
      setError('Please select a job role.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(
        `${API_URL}/api/skills/gap-analysis?jobRole=${encodeURIComponent(jobRole)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || 'Skill gap analysis failed.');
      }

      const data = await response.json();
      setResult(data);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="skill-gap-page">

      <div className="profile-intro">
        <p className="eyebrow">CAREER DEVELOPMENT</p>

        <h2>Skill Gap Analysis</h2>

        <p>
          Discover how your current skills match your target
          career role and identify what you need to learn next.
        </p>
      </div>

      <div className="skill-gap-selector">

        <label htmlFor="gap-job-role">
          Select your target job role
        </label>

        <select
          id="gap-job-role"
          value={jobRole}
          disabled={rolesLoading || jobRoles.length === 0}
          onChange={handleJobRoleChange}
        >
          {rolesLoading && (
            <option value="">Loading job roles...</option>
          )}

          {!rolesLoading && jobRoles.length === 0 && (
            <option value="">No job roles available</option>
          )}

          {jobRoles.map(role => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>

        <button
          className="primary-button"
          type="button"
          onClick={analyzeGap}
          disabled={loading || rolesLoading || !jobRole}
        >
          {loading ? 'Analyzing...' : 'Analyze Skill Gap'}
        </button>

      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <p className="loading-message">
          Comparing your skills with job requirements...
        </p>
      )}

      {result && (
        <>
          <div className="skill-gap-result-heading">

            <p className="eyebrow">ANALYSIS RESULTS</p>

            <h2>{result.jobRole}</h2>

            <p>
              Comparison based on skills saved in your VEYRA profile.
            </p>

          </div>

          <div className="skill-gap-score-grid">

            <article className="skill-gap-score-card">

              <span>SKILL MATCH</span>

              <h2>{result.skillMatchPercentage}%</h2>

              <div className="skill-gap-progress">
                <div
                  className="skill-gap-progress-fill match-fill"
                  style={{
                    width: `${result.skillMatchPercentage}%`
                  }}
                />
              </div>

              <p>Required skills already added</p>

            </article>

            <article className="skill-gap-score-card">

              <span>SKILL GAP</span>

              <h2>{result.skillGapPercentage}%</h2>

              <div className="skill-gap-progress">
                <div
                  className="skill-gap-progress-fill gap-fill"
                  style={{
                    width: `${result.skillGapPercentage}%`
                  }}
                />
              </div>

              <p>Required skills not yet added</p>

            </article>

            <article className="skill-gap-score-card">

              <span>SKILLS MATCHED</span>

              <h2>
                {result.matchedSkillCount}/{result.totalRequiredSkills}
              </h2>

              <p>Skills detected in your profile</p>

            </article>

          </div>

          <div className="skill-gap-columns">

            <article className="skill-gap-panel">

              <p className="eyebrow">YOUR STRENGTHS</p>

              <h3>Matched Skills</h3>

              {result.matchedSkills.length === 0 ? (
                <p>No matching skills found.</p>
              ) : (
                result.matchedSkills.map(skill => (
                  <div className="skill-gap-item" key={skill}>
                    <span>{skill}</span>

                    <strong className="matched-label">
                      Matched
                    </strong>
                  </div>
                ))
              )}

            </article>

            <article className="skill-gap-panel">

              <p className="eyebrow">AREAS TO DEVELOP</p>

              <h3>Missing Skills</h3>

              {result.missingSkills.length === 0 ? (
                <p>All required skills are in your profile.</p>
              ) : (
                result.missingSkills.map(skill => (
                  <div className="skill-gap-item" key={skill}>
                    <span>{skill}</span>

                    <strong className="missing-label">
                      Not added
                    </strong>
                  </div>
                ))
              )}

            </article>

          </div>

          <article className="skill-gap-panel">

            <p className="eyebrow">YOUR NEXT STEPS</p>

            <h3>Learning Recommendations</h3>

            {result.recommendations.map((recommendation, index) => (
              <div
                className="skill-gap-recommendation"
                key={index}
              >
                <span>
                  {String(index + 1).padStart(2, '0')}
                </span>

                <p>{recommendation}</p>
              </div>
            ))}

          </article>

          <p className="skill-gap-explanation">
            {result.explanation}
          </p>

        </>
      )}

    </section>
  );
}

export default SkillGapAnalysis;
