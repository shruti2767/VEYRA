import { useEffect, useState } from 'react';
import './Profile.css';

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:8080"}`;

const emptyProfile = {
  education: '',
  degree: '',
  graduationYear: '',
  careerInterest: '',
  experienceLevel: '',
};

function Profile({ token }) {
  const [profile, setProfile] = useState(emptyProfile);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function fetchProfile() {
      setLoading(true);
      setError('');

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

        if (response.status === 401 || response.status === 403) {
          throw new Error(
            'Your session has expired. Please log in again.'
          );
        }

        if (!response.ok) {
          throw new Error('Unable to load your profile.');
        }

        const data = await response.json();

        // User information from User table
        setName(data.name ?? '');
        setEmail(data.email ?? '');

        // Profile information from UserProfile table
        setProfile({
          education: data.education ?? '',
          degree: data.degree ?? '',
          graduationYear: data.graduationYear ?? '',
          careerInterest: data.careerInterest ?? '',
          experienceLevel: data.experienceLevel ?? '',
        });

      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            err.message ||
            'Unable to connect to the server.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => controller.abort();
  }, [token]);

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          <div className="profile-spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">

      <div className="profile-intro">
        <p className="eyebrow">YOUR PROFILE</p>

        <h2>My Profile</h2>

        <p>
          Your account information and career profile,
          all in one place.
        </p>
      </div>

      {error && (
        <div className="profile-error">
          {error}
        </div>
      )}

      {!error && (
        <>
          {/* ACCOUNT INFORMATION */}

          <section className="profile-card profile-account-card">

            <div className="profile-avatar">
              {name
                ? name.charAt(0).toUpperCase()
                : 'U'}
            </div>

            <div className="profile-account-info">

              <div>
                <span className="profile-label">
                  NAME
                </span>

                <h3>
                  {name || 'Name not available'}
                </h3>
              </div>

              <div>
                <span className="profile-label">
                  EMAIL
                </span>

                <p>
                  {email || 'Email not available'}
                </p>
              </div>

            </div>

          </section>


          {/* CAREER PROFILE */}

          <section className="profile-card">

            <div className="profile-card-header">

              <div>
                <span className="profile-section-label">
                  CAREER INFORMATION
                </span>

                <h3>Career Profile</h3>
              </div>

              <span className="profile-badge">
                VEYRA PROFILE
              </span>

            </div>

            <div className="profile-grid">

              <div className="profile-info-item">
                <span>Education</span>
                <strong>
                  {profile.education || 'Not added yet'}
                </strong>
              </div>

              <div className="profile-info-item">
                <span>Degree</span>
                <strong>
                  {profile.degree || 'Not added yet'}
                </strong>
              </div>

              <div className="profile-info-item">
                <span>Graduation Year</span>
                <strong>
                  {profile.graduationYear || 'Not added yet'}
                </strong>
              </div>

              <div className="profile-info-item">
                <span>Career Interest</span>
                <strong>
                  {profile.careerInterest || 'Not added yet'}
                </strong>
              </div>

              <div className="profile-info-item">
                <span>Experience Level</span>
                <strong>
                  {profile.experienceLevel || 'Not added yet'}
                </strong>
              </div>

            </div>

          </section>


          {/* PROFILE NOTE */}

          <section className="profile-note">

            <div className="profile-note-icon">
              V
            </div>

            <div>
              <h4>Your profile powers VEYRA</h4>

              <p>
                Your profile information is used together
                with your skills, experience and resume to
                generate career-readiness insights.
              </p>
            </div>

          </section>

        </>
      )}

    </div>
  );
}

export default Profile;