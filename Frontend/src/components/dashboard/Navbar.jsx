import React from 'react';
import { Link } from 'react-router-dom';
import { Search, Bell, User } from 'lucide-react';
import './Navbar.css';

export const Navbar = ({ seller, shopName, notificationCount = 2 }) => {
  return (
    <header className="dash-header">
      {/* Left: Search Bar */}
      <div className="dash-header-search">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="Search catalog, orders..."
          className="search-input"
        />
      </div>

      {/* Right: Notification & Profile Section */}
      <div className="dash-header-actions">
        {/* Notification Button */}
        <button type="button" className="nav-notification-btn" title="Notifications">
          <Bell size={20} />
          {notificationCount > 0 && (
            <span className="notification-badge">{notificationCount}</span>
          )}
        </button>

        {/* Divider line */}
        <div className="nav-divider" />

        {/* User Profile Link -> Navigates to Shop Profile */}
        <Link to="/seller/shop" className="nav-profile-card" title="Manage Shop Profile">
          <div className="avatar-circle">
            {seller?.logo_url ? (
              <img src={seller.logo_url} alt="Shop Avatar" className="avatar-img" />
            ) : (
              <span className="avatar-initial">
                {seller?.name ? seller.name.charAt(0).toUpperCase() : 'A'}
              </span>
            )}
          </div>
          
          <div className="profile-info">
            <span className="profile-name">{seller?.name || 'Abaynew Dessie'}</span>
            <span className="profile-role">Shop Owner</span>
          </div>
        </Link>
      </div>
    </header>
  );
};