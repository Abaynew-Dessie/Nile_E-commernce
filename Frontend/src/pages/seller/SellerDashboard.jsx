import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  DollarSign,
  Plus,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { formatDate, formatETB } from '../../utils/format';

export const SellerDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardService.getStats();
      setData(res);
    } catch {
      setData(null);
      setError('Store statistics could not be loaded. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center', color: '#1C1917' }}>Loading store statistics…</div>;
  }

  if (error || !data) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ color: '#B91C1C', marginBottom: '1rem' }}>{error}</p>
        <button
          type="button"
          onClick={fetchStats}
          style={{ background: '#C59A3F', color: '#fff', padding: '0.7rem 1.2rem', borderRadius: '8px', fontWeight: 700 }}
        >
          Try again
        </button>
      </div>
    );
  }

  const { summary, sales_trend: salesTrend = [], recent_orders: recentOrders = [] } = data;
  const maxSales = Math.max(1, ...salesTrend.map((item) => Number(item.sales) || 0));

  const statCards = [
    { label: 'Total Revenue', value: formatETB(summary.total_revenue), sub: 'From non-cancelled orders', icon: DollarSign, color: '#C59A3F', bg: '#FEF3C7' },
    { label: 'Total Orders', value: summary.total_orders, sub: `${summary.pending_orders} pending fulfillment`, icon: ShoppingBag, color: '#2563EB', bg: '#DBEAFE' },
    { label: 'Completed Orders', value: summary.completed_orders, sub: 'Successfully delivered', icon: CheckCircle2, color: '#059669', bg: '#D1FAE5' },
    { label: 'Low Stock Items', value: summary.low_stock_count, sub: 'Five units or fewer', icon: AlertTriangle, color: '#DC2626', bg: '#FEE2E2' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 'bold', margin: '0 0 0.25rem 0', color: '#1C1917' }}>
            Store Performance Overview
          </h1>
          <p style={{ margin: 0, color: '#78716C', fontSize: '0.95rem' }}>
            Track sales, manage inventory alerts, and view recent customer activity.
          </p>
        </div>

        <Link
          to="/seller/products/new"
          style={{
            backgroundColor: '#C59A3F',
            color: '#FFFFFF',
            padding: '0.75rem 1.25rem',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: '600',
            fontSize: '0.9rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Plus size={18} /> Add New Product
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              style={{
                backgroundColor: '#FFFFFF',
                padding: '1.5rem',
                borderRadius: '12px',
                border: '1px solid #E7E5E4',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <div>
                <span style={{ fontSize: '0.85rem', color: '#78716C', fontWeight: '500' }}>{card.label}</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0.4rem 0 0.25rem 0', color: '#1C1917' }}>
                  {card.value}
                </h3>
                <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#78716C' }}>{card.sub}</span>
              </div>
              <div style={{ backgroundColor: card.bg, color: card.color, padding: '0.6rem', borderRadius: '10px' }}>
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E5E4', padding: '1.5rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: 0, color: '#1C1917', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={20} color="#C59A3F" /> Revenue Growth (ETB)
            </h3>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#78716C' }}>
              Monthly sales totals over the last 6 months
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '200px', paddingTop: '1rem', borderBottom: '1px solid #E7E5E4' }}>
            {salesTrend.map((item, index) => {
              const heightPercent = Math.round((Number(item.sales) / maxSales) * 100);
              return (
                <div key={`${item.month}-${index}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#C59A3F' }}>
                    {Number(item.sales) > 0 ? `${(Number(item.sales) / 1000).toFixed(1)}k` : '0'}
                  </span>
                  <div
                    style={{
                      width: '36px',
                      height: `${Math.max(heightPercent, 2)}%`,
                      backgroundColor: index === salesTrend.length - 1 ? '#C59A3F' : '#F5E6C8',
                      borderRadius: '6px 6px 0 0',
                      transition: 'height 0.4s ease',
                    }}
                  />
                  <span style={{ fontSize: '0.8rem', color: '#78716C', fontWeight: '500' }}>{item.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E5E4', padding: '1.25rem' }}>
            <h4 style={{ margin: '0 0 1rem 0', color: '#1C1917', fontSize: '1rem', fontWeight: 'bold' }}>
              Quick Management
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { to: '/seller/products', label: 'Manage Product Catalog' },
                { to: '/seller/orders', label: 'View Pending Orders' },
                { to: '/seller/profile', label: 'Update Store Profile' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    backgroundColor: '#FAF7F2',
                    color: '#1C1917',
                    textDecoration: 'none',
                    fontWeight: '600',
                    fontSize: '0.875rem',
                  }}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={16} color="#C59A3F" />
                </Link>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: '#FAF7F2', borderRadius: '12px', padding: '1.25rem', border: '1px solid #F5E6C8' }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#C59A3F', fontSize: '0.95rem', fontWeight: 'bold' }}>
              ✦ Cultural Seller Tip
            </h4>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#44403C', lineHeight: '1.5' }}>
              Adding regional weaving details (e.g. Gondar, Dorze, Wollo) increases customer search visibility.
            </p>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E7E5E4', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: 0, color: '#1C1917' }}>Recent Orders</h3>
          <Link to="/seller/orders" style={{ fontSize: '0.875rem', color: '#C59A3F', fontWeight: '600', textDecoration: 'none' }}>
            View All Orders →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p style={{ color: '#78716C', fontSize: '0.9rem' }}>No orders yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E7E5E4', color: '#78716C' }}>
                  <th style={{ padding: '0.75rem 0' }}>Order</th>
                  <th style={{ padding: '0.75rem 0' }}>Customer</th>
                  <th style={{ padding: '0.75rem 0' }}>Item</th>
                  <th style={{ padding: '0.75rem 0' }}>Amount</th>
                  <th style={{ padding: '0.75rem 0' }}>Status</th>
                  <th style={{ padding: '0.75rem 0' }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #FAF7F2' }}>
                    <td style={{ padding: '1rem 0', fontWeight: '600', color: '#1C1917' }}>
                      #{order.order_number || order.id}
                    </td>
                    <td style={{ padding: '1rem 0' }}>{order.buyer?.full_name || 'Customer'}</td>
                    <td style={{ padding: '1rem 0', color: '#44403C' }}>
                      {order.items?.[0]?.product?.name || '—'}
                    </td>
                    <td style={{ padding: '1rem 0', fontWeight: '600' }}>{formatETB(order.total_amount)}</td>
                    <td style={{ padding: '1rem 0' }}>
                      <span
                        style={{
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.78rem',
                          fontWeight: '600',
                          backgroundColor: order.status === 'delivered' ? '#D1FAE5' : order.status === 'pending' ? '#FEF3C7' : '#DBEAFE',
                          color: order.status === 'delivered' ? '#065F46' : order.status === 'pending' ? '#92400E' : '#1E40AF',
                          textTransform: 'capitalize',
                        }}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0', color: '#78716C' }}>{formatDate(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
