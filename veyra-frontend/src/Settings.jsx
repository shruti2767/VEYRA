
import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

function Settings({ token, onDeleted }) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function deleteAccount(event) {
    event.preventDefault();
    setError('');

    if (!password.trim()) {
      setError('Please enter your current password.');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to permanently delete your VEYRA account? This action cannot be undone.'
    );

    if (!confirmed) return;

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/users/my-account/delete`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ password }),
        }
      );

      const responseText = await response.text();

      if (!response.ok) {
        let message = responseText || `Deletion failed (${response.status}).`;

        try {
          const data = JSON.parse(responseText);
          message = data.message || data.detail || data.error || message;
        } catch {
          // Keep the original response message.
        }

        throw new Error(message);
      }

      alert('Your VEYRA account has been deleted successfully.');
      onDeleted();
    } catch (err) {
      setError(err.message || 'Unable to delete your account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="profile-page">
      <div className="profile-intro">
        <p className="eyebrow">ACCOUNT SETTINGS</p>
        <h2>Manage your account</h2>
        <p>
          Manage your VEYRA account and account security.
        </p>
      </div>

      <div className="profile-form">
        <div className="profile-form-heading">
          <div>
            <span className="form-step-label">DANGER ZONE</span>
            <h3>Delete your account</h3>
            <p>
              Permanently delete your account and associated
              personal data from VEYRA.
            </p>
          </div>
        </div>

        <form onSubmit={deleteAccount}>
          <div className="profile-fields">
            <label className="profile-field profile-field-full">
              <span>Confirm your current password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your current password"
                autoComplete="current-password"
                required
              />
            </label>
          </div>

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          <div className="profile-form-footer">
            <p>
              This action is permanent and cannot be undone.
            </p>

            <button
              type="submit"
              className="primary-button"
              disabled={loading || !password.trim()}
              style={{ backgroundColor: '#c62828' }}
            >
              {loading ? 'Deleting account...' : 'Delete My Account'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default Settings;
