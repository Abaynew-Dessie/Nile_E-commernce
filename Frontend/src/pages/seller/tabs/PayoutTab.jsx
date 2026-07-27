import React, { useState, useEffect } from 'react';
import { Save, RefreshCw, CheckCircle2 } from 'lucide-react';
import { settingsService } from '../../../services/settingsService';

export const PayoutTab = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [payout, setPayout] = useState({
    payout_method: 'telebirr',
    account_name: '',
    account_number: '',
  });

  useEffect(() => {
    fetchPayoutDetails();
  }, []);

  const fetchPayoutDetails = async () => {
    try {
      const data = await settingsService.getPayout();
      if (data) {
        setPayout({
          payout_method: data.payout_method || 'telebirr',
          account_name: data.account_name || '',
          account_number: data.account_number || '',
        });
      }
    } catch (err) {
      console.warn('Could not load payout settings:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setMessage('');
      await settingsService.updatePayout(payout);
      setMessage('Payout preferences saved successfully!');
    } catch (err) {
      setMessage('Failed to save payout settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shp-card" style={{ maxWidth: '600px' }}>
      <h3>Payout Method</h3>
      <p style={{ margin: '-0.5rem 0 1rem 0', color: '#78716C', fontSize: '0.85rem' }}>
        Select your preferred method for receiving sales revenue payouts.
      </p>

      {message && <div className="shp-alert">{message}</div>}

      <form onSubmit={handleSubmit} className="shp-field" style={{ gap: '1rem' }}>
        <div className="shp-field">
          <label>Payout Channel</label>
          <select
            value={payout.payout_method}
            onChange={(e) => setPayout({ ...payout, payout_method: e.target.value })}
            className="shp-input"
          >
            <option value="telebirr">Telebirr</option>
            <option value="cbe_birr">CBE Birr</option>
            <option value="cbe_bank">Commercial Bank of Ethiopia (CBE)</option>
            <option value="dashen">Dashen Bank / Amole</option>
            <option value="boa">Bank of Abyssinia</option>
          </select>
        </div>

        <div className="shp-field">
          <label>Account Holder Name</label>
          <input
            type="text"
            required
            placeholder="e.g. Abebe Bikila"
            value={payout.account_name}
            onChange={(e) => setPayout({ ...payout, account_name: e.target.value })}
            className="shp-input"
          />
        </div>

        <div className="shp-field">
          <label>Phone / Account Number</label>
          <input
            type="text"
            required
            placeholder="0911234567 or 1000xxxxxxxxx"
            value={payout.account_number}
            onChange={(e) => setPayout({ ...payout, account_number: e.target.value })}
            className="shp-input"
          />
        </div>

        <div className="shp-actions" style={{ marginTop: '0.5rem' }}>
          <button type="submit" disabled={loading} className="shp-save-btn">
            {loading ? <RefreshCw size={16} className="spin" /> : <Save size={16} />}
            <span>Save Payout Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};