import React, { useEffect, useState } from 'react';
import { DollarSign, Package, ShoppingBag, TrendingUp } from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';
import { formatETB } from '../../utils/format';
import './Analytics.css';

export const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsService.getSummary();
      setData(res);
    } catch {
      setData(null);
      setError('Analytics could not be loaded. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) return <div className="an-loading">Loading analytics…</div>;

  if (error || !data) {
    return (
      <div className="an-container">
        <div className="an-header">
          <h1 className="an-title">Performance Analytics</h1>
        </div>
        <div className="an-table-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <p style={{ color: '#B91C1C', marginBottom: '1rem' }}>{error}</p>
          <button
            type="button"
            onClick={fetchAnalytics}
            style={{ background: '#C59A3F', color: '#fff', padding: '0.7rem 1.2rem', borderRadius: '8px', fontWeight: 700 }}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { summary, top_products: topProducts = [] } = data;

  return (
    <div className="an-container">
      <div className="an-header">
        <h1 className="an-title">Performance Analytics</h1>
        <p className="an-subtitle">Track your revenue, sales volume, and top-performing cultural items.</p>
      </div>

      <div className="an-stats-grid">
        <div className="an-card">
          <div className="an-icon-box revenue"><DollarSign size={20} /></div>
          <div>
            <span className="an-label">Total Revenue</span>
            <h3 className="an-value">{formatETB(summary.total_revenue)}</h3>
          </div>
        </div>

        <div className="an-card">
          <div className="an-icon-box orders"><ShoppingBag size={20} /></div>
          <div>
            <span className="an-label">Total Orders</span>
            <h3 className="an-value">{summary.total_orders}</h3>
          </div>
        </div>

        <div className="an-card">
          <div className="an-icon-box items"><Package size={20} /></div>
          <div>
            <span className="an-label">Items Sold</span>
            <h3 className="an-value">{summary.total_items}</h3>
          </div>
        </div>

        <div className="an-card">
          <div className="an-icon-box rate"><TrendingUp size={20} /></div>
          <div>
            <span className="an-label">Delivered Rate</span>
            <h3 className="an-value">{summary.conversion}</h3>
          </div>
        </div>
      </div>

      <div className="an-section">
        <h3>Top Selling Products</h3>
        <div className="an-table-card">
          {topProducts.length === 0 ? (
            <p style={{ padding: '1.5rem', color: '#78716C' }}>No sales recorded yet.</p>
          ) : (
            <table className="an-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Units Sold</th>
                  <th>Total Earnings</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((item) => (
                  <tr key={item.product_id}>
                    <td className="an-product-title">{item.product?.name || 'Product'}</td>
                    <td>{item.total_sold} units</td>
                    <td className="an-earnings">{formatETB(item.total_earnings)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
