import React, { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck, Info, ShoppingBag, Star } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import './Notifications.css';

export const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const fetchNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data || []);
    } catch {
      setNotifications([]);
      setError('Notifications could not be loaded. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)));
    } catch {
      setError('The notification could not be marked as read.');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    } catch {
      setError('Notifications could not be updated.');
    }
  };

  const filteredNotifications = notifications.filter((item) => (filter === 'unread' ? !item.read : true));

  const getIcon = (type) => {
    switch (type) {
      case 'order':
        return <ShoppingBag size={18} className="nt-icon-order" />;
      case 'review':
        return <Star size={18} className="nt-icon-review" />;
      default:
        return <Info size={18} className="nt-icon-system" />;
    }
  };

  if (loading) return <div className="nt-loading">Loading notifications…</div>;

  return (
    <div className="nt-container">
      <div className="nt-header">
        <div>
          <h1 className="nt-title">Notifications</h1>
          <p className="nt-subtitle">Stay updated on your store activity, orders, and reviews.</p>
        </div>
        <button type="button" onClick={handleMarkAllAsRead} className="nt-read-all-btn">
          <CheckCheck size={16} />
          <span>Mark All as Read</span>
        </button>
      </div>

      {error && <div className="nt-error">{error}</div>}

      <div className="nt-filter-tabs">
        <button
          type="button"
          className={`nt-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          className={`nt-tab ${filter === 'unread' ? 'active' : ''}`}
          onClick={() => setFilter('unread')}
        >
          Unread ({notifications.filter((item) => !item.read).length})
        </button>
      </div>

      <div className="nt-list">
        {filteredNotifications.length === 0 ? (
          <div className="nt-empty">
            <Bell size={32} color="#A8A29E" />
            <p>No notifications found.</p>
          </div>
        ) : (
          filteredNotifications.map((item) => (
            <div key={item.id} className={`nt-card ${!item.read ? 'unread' : ''}`}>
              <div className="nt-icon-wrapper">{getIcon(item.type)}</div>

              <div className="nt-content">
                <div className="nt-title-row">
                  <h4 className="nt-item-title">{item.title}</h4>
                  <span className="nt-time">{item.created_at}</span>
                </div>
                <p className="nt-message">{item.message}</p>
              </div>

              {!item.read && (
                <button
                  type="button"
                  onClick={() => handleMarkAsRead(item.id)}
                  className="nt-read-btn"
                  title="Mark as read"
                >
                  <Check size={16} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
