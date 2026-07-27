import React, { useState, useEffect } from 'react';
import { Bell, ShoppingBag, Star, Info, Check, CheckCheck, RefreshCw } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import './Notifications.css';

export const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getNotifications();
      setNotifications(data || []);
    } catch (err) {
      console.warn('Failed to fetch notifications, using fallback data:', err);
      // Temporary mock data while backend endpoint is being connected
      setNotifications([
        {
          id: 1,
          type: 'order',
          title: 'New Order Received!',
          message: 'Buyer Abebe Bikila ordered 2x Habesha Kemis (Gold Border).',
          read: false,
          created_at: '10 mins ago'
        },
        {
          id: 2,
          type: 'review',
          title: 'New 5-Star Review',
          message: 'Tigist K. left a 5-star rating on "Handwoven Jebena Set".',
          read: false,
          created_at: '2 hours ago'
        },
        {
          id: 3,
          type: 'system',
          title: 'Profile Updated',
          message: 'Your shop address and logo were updated successfully.',
          read: true,
          created_at: '1 day ago'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  const filteredNotifications = notifications.filter((item) => {
    if (filter === 'unread') return !item.read;
    return true;
  });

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

  if (loading) {
    return <div className="nt-loading">Loading notifications...</div>;
  }

  return (
    <div className="nt-container">
      <div className="nt-header">
        <div>
          <h1 className="nt-title">Notifications</h1>
          <p className="nt-subtitle">Stay updated on your store activity, orders, and reviews.</p>
        </div>
        <button onClick={handleMarkAllAsRead} className="nt-read-all-btn">
          <CheckCheck size={16} />
          <span>Mark All as Read</span>
        </button>
      </div>

      <div className="nt-filter-tabs">
        <button
          className={`nt-tab ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({notifications.length})
        </button>
        <button
          className={`nt-tab ${filter === 'unread' ? 'active' : ''}`}
          onClick={() => setFilter('unread')}
        >
          Unread ({notifications.filter((n) => !n.read).length})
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
            <div
              key={item.id}
              className={`nt-card ${!item.read ? 'unread' : ''}`}
            >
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