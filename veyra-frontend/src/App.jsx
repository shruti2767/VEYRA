
import { useEffect, useState } from 'react';
import Login from './Login';
import './App.css';
import SkillsPage from './SkillsPage.jsx';
import Experience from './Experience';
import ResumeIntelligence from './ResumeIntelligence.jsx';
import SkillGapAnalysis from './SkillGapAnalysis.jsx';
import LearningRoadmap from './LearningRoadmap';
import JobApplications from './JobApplications.jsx';
import Reports from "./Reports.jsx";
import Settings from './Settings.jsx';

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}`;

const pages = [
  'Overview',
  'My Profile',
  'Skills',
  'Skill Gap Analysis',
  'Experience',
  'Resume Intelligence',
  'Learning Roadmap',
  'Career Readiness',
  'Job Applications',
  'Reports',

  'Settings',
];

const emptyProfile = {
  education: '',
  degree: '',
  graduationYear: '',
  careerInterest: '',
  experienceLevel: '',
};

/* =====================================================
   CAREER READINESS COMPONENT
===================================================== */

function CareerReadiness({ token, onOpenResume }) {
  const [resumes, setResumes] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [result, setResult] = useState(null);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadOptions() {
      setLoadingOptions(true);
      setError('');

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [resumeResponse, roleResponse] = await Promise.all([
          fetch(`${API_URL}/api/resumes`, {
            headers,
            signal: controller.signal,
          }),
          fetch(`${API_URL}/api/skills/job-roles`, {
            headers,
            signal: controller.signal,
          }),
        ]);

        if (!resumeResponse.ok) {
          throw new Error(
            `Unable to load resumes (${resumeResponse.status}).`
          );
        }

        if (!roleResponse.ok) {
          throw new Error(
            `Unable to load job roles (${roleResponse.status}).`
          );
        }

        const resumeData = await resumeResponse.json();
        const roleData = await roleResponse.json();

        const resumeList = Array.isArray(resumeData)
          ? resumeData
          : Array.isArray(resumeData?.content)
            ? resumeData.content
            : [];

        const roleList = Array.isArray(roleData)
          ? roleData
          : Array.isArray(roleData?.content)
            ? roleData.content
            : [];

        const validResumes = resumeList.filter(
          (resume) => resume?.id != null
        );

        const validRoles = roleList
          .map((role) =>
            typeof role === 'string'
              ? role
              : role?.title ?? role?.role ?? role?.name ?? ''
          )
          .filter(Boolean);

        setResumes(validResumes);
        setRoles(validRoles);

        setSelectedResumeId(
          validResumes.length
            ? String(validResumes[0].id)
            : ''
        );

        setSelectedRole(validRoles[0] ?? '');
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            err.message || 'Unable to load career readiness options.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingOptions(false);
        }
      }
    }

    loadOptions();

    return () => controller.abort();
  }, [token]);

  async function analyzeReadiness(event) {
    event.preventDefault();

    if (!selectedResumeId || !selectedRole) {
      return;
    }

    setAnalyzing(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(
        `${API_URL}/api/resumes/${selectedResumeId}/readiness?role=${encodeURIComponent(selectedRole)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const responseText = await response.text();
      let data = {};

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          data = { message: responseText };
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.detail ||
          data.error ||
          `Analysis failed (${response.status}).`
        );
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message || 'Unable to analyze career readiness.'
      );
    } finally {
      setAnalyzing(false);
    }
  }

  const score = Number(
    result?.overallReadinessScore ??
    result?.readinessScore ??
    0
  );

  const scoreValue = Number.isFinite(score)
    ? Math.max(0, Math.min(100, score))
    : 0;

  return (
    <section className="profile-page">
      <div className="profile-intro">
        <p className="eyebrow">
          CAREER READINESS ASSESSMENT
        </p>

        <h2>Understand how prepared you are</h2>

        <p>
          Evaluate your profile skills, resume skills, and
          recorded experience against your selected job role.
        </p>
      </div>

      <form
        className="profile-form"
        onSubmit={analyzeReadiness}
      >
        <div className="profile-form-heading">
          <div>
            <span className="form-step-label">
              ASSESSMENT SETUP
            </span>

            <h3>Select your resume and target role</h3>

            <p>
              Choose the resume and job role for your assessment.
            </p>
          </div>
        </div>

        {loadingOptions ? (
          <p className="loading-message">
            Loading your resumes and job roles...
          </p>
        ) : (
          <div className="profile-fields">
            <label className="profile-field">
              <span>Resume *</span>

              <select
                required
                value={selectedResumeId}
                onChange={(event) => {
                  setSelectedResumeId(event.target.value);
                  setResult(null);
                }}
                disabled={!resumes.length}
              >
                <option value="">Select a resume</option>

                {resumes.map((resume) => (
                  <option
                    key={resume.id}
                    value={String(resume.id)}
                  >
                    {resume.originalFileName ||
                      resume.fileName ||
                      `Resume #${resume.id}`}
                  </option>
                ))}
              </select>
            </label>

            <label className="profile-field">
              <span>Target job role *</span>

              <select
                required
                value={selectedRole}
                onChange={(event) => {
                  setSelectedRole(event.target.value);
                  setResult(null);
                }}
                disabled={!roles.length}
              >
                <option value="">Select a job role</option>

                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {!loadingOptions && !resumes.length && (
          <div className="empty-state">
            <h3>No resume found</h3>

            <p>
              Upload a PDF resume before running your assessment.
            </p>

            <button
              className="secondary-button"
              type="button"
              onClick={onOpenResume}
            >
              Go to Resume Intelligence
            </button>
          </div>
        )}

        {!loadingOptions && !roles.length && (
          <p className="error-message">
            No job roles were returned by the server.
          </p>
        )}

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <div className="profile-form-footer">
          <p>
            Analysis uses your saved profile, skills,
            experience, and selected resume.
          </p>

          <button
            className="primary-button"
            type="submit"
            disabled={
              loadingOptions ||
              analyzing ||
              !resumes.length ||
              !roles.length ||
              !selectedResumeId ||
              !selectedRole
            }
          >
            {analyzing
              ? 'Analyzing readiness...'
              : 'Analyze career readiness'}
          </button>
        </div>
      </form>

      {result && (
        <>
          <section className="section-block">
            <div className="section-heading">
              <div>
                <p className="eyebrow">
                  ASSESSMENT RESULT
                </p>

                <h2>{result.role || selectedRole}</h2>
              </div>

              <span className="section-note">
                Report #{result.reportId ?? '—'}
              </span>
            </div>

            <div className="stats-grid">
              <article className="stat-card">
                <div className="stat-card-heading">
                  <span className="stat-caption">
                    OVERALL READINESS
                  </span>
                </div>

                <h3>{scoreValue.toFixed(0)}%</h3>
                <p>Rule-based readiness estimate</p>
              </article>

              <article className="stat-card">
                <div className="stat-card-heading">
                  <span className="stat-caption">
                    PROFILE SKILLS
                  </span>
                </div>

                <h3>
                  {Number(result.profileSkillReadiness ?? 0).toFixed(0)}%
                </h3>

                <p>Skills matched from your profile</p>
              </article>

              <article className="stat-card">
                <div className="stat-card-heading">
                  <span className="stat-caption">
                    RESUME SKILLS
                  </span>
                </div>

                <h3>
                  {Number(result.resumeSkillReadiness ?? 0).toFixed(0)}%
                </h3>

                <p>Skills identified in your resume</p>
              </article>

              <article className="stat-card">
                <div className="stat-card-heading">
                  <span className="stat-caption">
                    EXPERIENCE
                  </span>
                </div>

                <h3>
                  {Number(result.experienceReadiness ?? 0).toFixed(0)}%
                </h3>

                <p>
                  {result.totalExperienceEntries ?? 0}
                  {' '}experience entries recorded
                </p>
              </article>
            </div>
          </section>

          <section className="content-grid">
            <article className="panel">
              <p className="eyebrow">
                PROFILE SKILL MATCH
              </p>

              <h2>Skills in your profile</h2>

              <h3>Matched</h3>

              {(result.profileMatchedSkills || []).length ? (
                <ul>
                  {result.profileMatchedSkills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              ) : (
                <p>No matching profile skills were found.</p>
              )}

              <h3>Missing</h3>

              {(result.profileMissingSkills || []).length ? (
                <ul>
                  {result.profileMissingSkills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              ) : (
                <p>No missing profile skills were reported.</p>
              )}
            </article>

            <article className="panel">
              <p className="eyebrow">
                RESUME SKILL MATCH
              </p>

              <h2>Skills in your resume</h2>

              <h3>Matched</h3>

              {(result.resumeMatchedSkills || []).length ? (
                <ul>
                  {result.resumeMatchedSkills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              ) : (
                <p>No matching resume skills were found.</p>
              )}

              <h3>Missing</h3>

              {(result.resumeMissingSkills || []).length ? (
                <ul>
                  {result.resumeMissingSkills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              ) : (
                <p>No missing resume skills were reported.</p>
              )}
            </article>
          </section>

          <section className="panel section-block">
            <p className="eyebrow">
              RECOMMENDED NEXT STEPS
            </p>

            <h2>Improve your readiness</h2>

            {(result.recommendations || []).length ? (
              <ul>
                {result.recommendations.map((item, index) => (
                  <li key={`${index}-${item}`}>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                No additional recommendations were returned.
              </p>
            )}

            {result.scoreExplanation && (
              <p className="panel-description">
                {result.scoreExplanation}
              </p>
            )}
          </section>
        </>
      )}
    </section>
  );
}

/* =====================================================
   MAIN APP
===================================================== */

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem('veyraToken')
  );

  const [dashboard, setDashboard] = useState(null);
  const [activePage, setActivePage] = useState('Overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [profile, setProfile] = useState(emptyProfile);
  const [profileExists, setProfileExists] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  function handleLogin(newToken) {
    localStorage.setItem('veyraToken', newToken);
    setToken(newToken);
  }

  function handleLogout() {
    localStorage.removeItem('veyraToken');
    setToken(null);
    setDashboard(null);
    setProfile(emptyProfile);
    setProfileExists(false);
    setActivePage('Overview');
    setError('');
    setProfileError('');
    setProfileSuccess('');
  }

  // LOAD DASHBOARD
  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function fetchDashboard() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `${API_URL}/api/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          localStorage.removeItem('veyraToken');
          setToken(null);
          setDashboard(null);
          return;
        }

        if (!response.ok) {
          throw new Error('Unable to load dashboard data.');
        }

        const data = await response.json();
        setDashboard(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            err.message || 'Unable to connect to the server.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => controller.abort();
  }, [token]);

  // LOAD PROFILE
  useEffect(() => {
    if (!token || activePage !== 'My Profile') {
      return;
    }

    const controller = new AbortController();

    async function fetchProfile() {
      setProfileLoading(true);
      setProfileError('');
      setProfileSuccess('');

      try {
        const response = await fetch(
          `${API_URL}/api/profiles/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (response.status === 404) {
          setProfile(emptyProfile);
          setProfileExists(false);
          return;
        }

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          throw new Error(
            'Your session could not be authorized. Please log in again.'
          );
        }

        if (!response.ok) {
          throw new Error('Unable to load your profile.');
        }

        const data = await response.json();

        setProfile({
          education: data.education ?? '',
          degree: data.degree ?? '',
          graduationYear: data.graduationYear ?? '',
          careerInterest: data.careerInterest ?? '',
          experienceLevel: data.experienceLevel ?? '',
        });

        setProfileExists(true);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setProfileError(
            err.message || 'Unable to connect to the server.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setProfileLoading(false);
        }
      }
    }

    fetchProfile();

    return () => controller.abort();
  }, [token, activePage]);

  // SAVE PROFILE
  async function saveProfile(event) {
    event.preventDefault();

    setProfileSaving(true);
    setProfileError('');
    setProfileSuccess('');

    try {
      const payload = {
        ...profile,
        graduationYear: profile.graduationYear
          ? Number(profile.graduationYear)
          : null,
      };

      const method = profileExists ? 'PUT' : 'POST';

      const endpoint = profileExists
        ? `${API_URL}/api/profiles/me`
        : `${API_URL}/api/profiles`;

      const response = await fetch(endpoint, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let message = 'Unable to save your profile.';

        try {
          const responseText = await response.text();

          if (responseText) {
            try {
              const errorData = JSON.parse(responseText);

              message =
                errorData.message ||
                errorData.detail ||
                errorData.error ||
                responseText;
            } catch {
              message = responseText;
            }
          }
        } catch {
          // Keep default message.
        }

        throw new Error(message);
      }

      const data = await response.json();

      setProfile({
        education: data.education ?? '',
        degree: data.degree ?? '',
        graduationYear: data.graduationYear ?? '',
        careerInterest: data.careerInterest ?? '',
        experienceLevel: data.experienceLevel ?? '',
      });

      setProfileExists(true);
      setProfileSuccess(
        'Your profile has been saved successfully.'
      );
    } catch (err) {
      setProfileError(
        err.message || 'Unable to connect to the server.'
      );
    } finally {
      setProfileSaving(false);
    }
  }

  // LOGIN CHECK
  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  const statusCounts =
    dashboard?.applicationStatusCounts ?? {};

  // MAIN UI
  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <button
          type="button"
          className="brand"
          onClick={() => setActivePage('Overview')}
          aria-label="Go to overview"
        >
          <span className="brand-mark">V</span>
          <span className="brand-name">
            veyra<span>.</span>
          </span>
        </button>

        <div className="workspace-label">
          YOUR CAREER SPACE
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {pages.map((page) => (
            <button
              key={page}
              type="button"
              className={`nav-item ${
                activePage === page ? 'active' : ''
              }`}
              aria-current={activePage === page ? 'page' : undefined}
              onClick={() => setActivePage(page)}
            >
              {page}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-label">
              YOUR NEXT CHAPTER
            </span>

            <h3>
              Build a career that moves you forward.
            </h3>

            <p>
              Understand your skills, prepare for
              opportunities, and track your progress.
            </p>
          </div>

          <div className="sidebar-user">
            <div className="avatar">V</div>

            <div className="user-info">
              <strong>Career workspace</strong>
              <span>Personal account</span>
            </div>
          </div>

          <button
            className="logout-button"
            type="button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">
              CAREER INTELLIGENCE PLATFORM
            </p>
            <h1>{activePage}</h1>
          </div>

          <div className="topbar-actions">
            <span className="workspace-status">
              <span className="status-dot" />
              Workspace active
            </span>

            <button
              className="topbar-logout"
              type="button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        {/* OVERVIEW */}
        {activePage === 'Overview' ? (
          <>
            <section className="welcome-banner">
              <div className="welcome-copy">
                <span className="welcome-label">
                  WELCOME TO YOUR CAREER SPACE
                </span>

                <h2>
                  Your ambitions deserve
                  <br />
                  <span>a clear direction.</span>
                </h2>

                <p>
                  Bring your skills, experience,
                  resume, and job search together
                  in one thoughtful workspace.
                </p>

                <button
                  className="primary-button"
                  type="button"
                  onClick={() =>
                    setActivePage('Resume Intelligence')
                  }
                >
                  Explore resume intelligence
                </button>
              </div>

              <div
                className="welcome-visual"
                aria-hidden="true"
              >
                <div className="visual-ring ring-large" />
                <div className="visual-ring ring-small" />

                <div className="visual-center">V</div>

                <div className="visual-label label-top">
                  Career
                </div>

                <div className="visual-label label-bottom">
                  Growth
                </div>
              </div>
            </section>

            {error && (
              <div className="error-message">{error}</div>
            )}

            {loading && (
              <p className="loading-message">
                Loading your career overview...
              </p>
            )}

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR ACTIVITY</p>
                  <h2>Career snapshot</h2>
                </div>

                <span className="section-note">
                  Live account data
                </span>
              </div>

              <div className="stats-grid">
                <article className="stat-card">
                  <div className="stat-card-heading">
                    <span className="stat-icon indigo">A</span>
                    <span className="stat-caption">
                      JOB SEARCH
                    </span>
                  </div>

                  <h3>
                    {dashboard
                      ? dashboard.totalApplications
                      : '—'}
                  </h3>

                  <p>Applications tracked</p>
                </article>

                <article className="stat-card">
                  <div className="stat-card-heading">
                    <span className="stat-icon violet">R</span>
                    <span className="stat-caption">
                      CAREER ANALYSIS
                    </span>
                  </div>

                  <h3>
                    {dashboard
                      ? dashboard.totalReadinessReports
                      : '—'}
                  </h3>

                  <p>Readiness reports saved</p>
                </article>

                <article className="stat-card">
                  <div className="stat-card-heading">
                    <span className="stat-icon mint">S</span>
                    <span className="stat-caption">
                      APPLICATION INSIGHTS
                    </span>
                  </div>

                  <h3>
                    {dashboard
                      ? Object.keys(statusCounts).length
                      : '—'}
                  </h3>

                  <p>Application status categories</p>
                </article>
              </div>
            </section>

            <section className="content-grid">
              <article className="panel">
                <div className="panel-heading">
                  <div>
                    <p className="eyebrow">
                      JOB SEARCH OVERVIEW
                    </p>
                    <h2>Application activity</h2>
                  </div>

                  <button
                    className="text-button"
                    type="button"
                    onClick={() =>
                      setActivePage('Job Applications')
                    }
                  >
                    Open tracker
                  </button>
                </div>

                {Object.keys(statusCounts).length > 0 ? (
                  <div className="status-list">
                    {Object.entries(statusCounts).map(
                      ([status, count]) => (
                        <div
                          className="status-row"
                          key={status}
                        >
                          <span>
                            {status.replaceAll('_', ' ')}
                          </span>
                          <strong>{count}</strong>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <div className="empty-state">
                    <div className="empty-illustration">
                      A
                    </div>

                    <h3>
                      Your applications will appear here
                    </h3>

                    <p>
                      Start tracking your job applications
                      to see a summary of their current statuses.
                    </p>

                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() =>
                        setActivePage('Job Applications')
                      }
                    >
                      Go to applications
                    </button>
                  </div>
                )}
              </article>

              <article className="panel">
                <p className="eyebrow">
                  CAREER DEVELOPMENT
                </p>

                <h2>Your next steps</h2>

                <p className="panel-description">
                  Keep your career profile organized and
                  prepare for your next opportunity.
                </p>

                <div className="next-steps">
                  {[
                    ['01', 'Complete your profile', 'My Profile'],
                    ['02', 'Add your skills', 'Skills'],
                    ['03', 'Review your resume', 'Resume Intelligence'],
                    ['04', 'Assess career readiness', 'Career Readiness'],
                  ].map(([number, label, page]) => (
                    <button
                      className="step-row"
                      key={number}
                      type="button"
                      onClick={() => setActivePage(page)}
                    >
                      <span className="step-number">
                        {number}
                      </span>

                      <span className="step-label">
                        {label}
                      </span>

                      <span className="step-open">
                        Open
                      </span>
                    </button>
                  ))}
                </div>
              </article>
            </section>
          </>
        ) : activePage === 'My Profile' ? (
          /* PROFILE */
          <section className="profile-page">
            <div className="profile-intro">
              <p className="eyebrow">
                YOUR CAREER WORKSPACE
              </p>

              <h2>Build your career profile</h2>

              <p>
                Keep your education and career interests
                up to date to organize your career journey.
              </p>
            </div>

            {profileLoading ? (
              <div className="loading-card">
                <span className="loading-spinner" />
                <p>Loading your profile...</p>
              </div>
            ) : (
              <form
                className="profile-form"
                onSubmit={saveProfile}
              >
                <div className="profile-form-heading">
                  <div>
                    <span className="form-step-label">
                      PROFILE INFORMATION
                    </span>

                    <h3>
                      {profileExists
                        ? 'Edit your profile'
                        : 'Create your profile'}
                    </h3>

                    <p>
                      Add the details that describe your
                      current education and career goals.
                    </p>
                  </div>

                  <span className="profile-badge">
                    {profileExists
                      ? 'Profile saved'
                      : 'New profile'}
                  </span>
                </div>

                <div className="profile-fields">
                  <label className="profile-field">
                    <span>Education *</span>

                    <input
                      required
                      value={profile.education}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          education: event.target.value,
                        })
                      }
                      placeholder="e.g. Undergraduate"
                    />
                  </label>

                  <label className="profile-field">
                    <span>Degree *</span>

                    <input
                      required
                      value={profile.degree}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          degree: event.target.value,
                        })
                      }
                      placeholder="e.g. Computer Engineering"
                    />
                  </label>

                  <label className="profile-field">
                    <span>Graduation year *</span>

                    <input
                      required
                      type="number"
                      min="2000"
                      max="2100"
                      value={profile.graduationYear}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          graduationYear: event.target.value,
                        })
                      }
                      placeholder="e.g. 2028"
                    />
                  </label>

                  <label className="profile-field">
                    <span>Career interest *</span>

                    <input
                      required
                      value={profile.careerInterest}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          careerInterest: event.target.value,
                        })
                      }
                      placeholder="e.g. Full Stack Development"
                    />
                  </label>

                  <label className="profile-field profile-field-full">
                    <span>Experience level *</span>

                    <select
                      required
                      value={profile.experienceLevel}
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          experienceLevel: event.target.value,
                        })
                      }
                    >
                      <option value="">
                        Select experience level
                      </option>
                      <option value="Student">Student</option>
                      <option value="Fresher">Fresher</option>
                      <option value="Entry Level">Entry Level</option>
                      <option value="Experienced">Experienced</option>
                    </select>
                  </label>
                </div>

                {profileError && (
                  <div className="error-message" role="alert">
                    {profileError}
                  </div>
                )}

                {profileSuccess && (
                  <div className="success-message" role="status">
                    <span className="success-check">✓</span>
                    {profileSuccess}
                  </div>
                )}

                <div className="profile-form-footer">
                  <p>
                    Your profile is associated with your
                    signed-in account.
                  </p>

                  <button
                    className="primary-button"
                    type="submit"
                    disabled={profileSaving}
                  >
                    {profileSaving
                      ? 'Saving profile...'
                      : profileExists
                        ? 'Save changes'
                        : 'Create profile'}
                  </button>
                </div>
              </form>
            )}
          </section>
        ) : activePage === 'Skills' ? (
          <SkillsPage token={token} />
        ) : activePage === 'Skill Gap Analysis' ? (
          <SkillGapAnalysis token={token} />
        ) : activePage === 'Experience' ? (
          <Experience token={token} />
        ) : activePage === 'Resume Intelligence' ? (
          <ResumeIntelligence token={token} />
        ) : activePage === 'Learning Roadmap' ? (
          <LearningRoadmap token={token} />
        ) : activePage === 'Career Readiness' ? (
          <CareerReadiness
            token={token}
            onOpenResume={() =>
              setActivePage('Resume Intelligence')
            }
          />
       ) : activePage === 'Job Applications' ? (
         <JobApplications token={token} />
       ) : activePage === 'Reports' ? (
         <Reports token={token} />
       ) : activePage === 'Settings' ? (
         <Settings
           token={token}
           onDeleted={handleLogout}
         />
       ) : (
          /* OTHER MODULES */
          <section className="page-placeholder">
            <div className="placeholder-icon">V</div>

            <p className="eyebrow">
              YOUR CAREER WORKSPACE
            </p>

            <h2>{activePage}</h2>

            <p>
              This module will be connected to its
              backend endpoints as we build the next
              part of VEYRA.
            </p>

            <button
              className="secondary-button"
              type="button"
              onClick={() => setActivePage('Overview')}
            >
              Return to overview
            </button>
          </section>
        )}

        <footer className="app-footer">
          <strong>
            VEYRA<span>.</span>
          </strong>

          <span>
            Career Intelligence &amp; Job Readiness Platform
          </span>
        </footer>
      </main>
    </div>
  );
}

export default App;
