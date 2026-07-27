import React, { useState } from 'react';
import { Save, RefreshCw } from 'lucide-react';
import { settingsService } from '../../../services/settingsService';

export const SecurityTab = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (passwords.new_password !== passwords.new_password_confirmation) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    try {
      setLoading(true);
      await settingsService.updatePassword(passwords);
      setMessage({ type: 'success', text: 'Password updated successfully!' });
      setPasswords({ current_password: '', new_password: '', new_password_confirmation: '' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update password.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shp-card" style={{ maxWidth: '600px' }}>
      <h3>Change Password</h3>
      <p style={{ margin: '-0.5rem 0 1rem 0', color: '#78716C', fontSize: '0.85rem' }}>
        Keep your seller account secure by updating your password periodically.
      </p>

      {message.text && (
        <div className="shp-alert" style={{ backgroundColor: message.type === 'error' ? '#FEE2E2' : '#D1FAE5', color: message.type === 'error' ? '#991B1B' : '#065F46' }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="shp-field" style={{ gap: '1rem' }}>
        <div className="shp-field">
          <label>Current Password</label>
          <input
            type="password"
            required
            value={passwords.current_password}
            onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
            className="shp-input"
          />
        </div>

        <div className="shp-field">
          <label>New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={passwords.new_password}
            onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
            className="shp-input"
          />
        </div>

        <div className="shp-field">
          <label>Confirm New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={passwords.new_password_confirmation}
            onChange={(e) => setPasswords({ ...passwords, new_password_confirmation: e.target.value })}
            className="shp-input"
          />
        </div>

        <div className="shp-actions" style={{ marginTop: '0.5rem' }}>
          <button type="submit" disabled={loading} className="shp-save-btn">
            {loading ? <RefreshCw size={16} className="spin" /> : <Save size={16} />}
            <span>Update Password</span>
          </button>
        </div>
      </form>
    </div>
  );
};