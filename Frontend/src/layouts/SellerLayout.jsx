import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ShoppingCart, 
  Boxes, 
  Users, 
  Star, 
  BarChart3, 
  Settings, 
  LogOut, 
  Search, 
  Bell, 
  Menu, 
  X 
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import './SellerLayout.css';

export const SellerLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/seller/dashboard', icon: LayoutDashboard },
    { label: 'Products', path: '/seller/products', icon: ShoppingBag },
    { label: 'Orders', path: '/seller/orders', icon: ShoppingCart },
    { label: 'Inventory', path: '/seller/inventory', icon: Boxes },
    { label: 'Customers', path: '/seller/customers', icon: Users },
    { label: 'Reviews', path: '/seller/reviews', icon: Star },
    { label: 'Analytics', path: '/seller/analytics', icon: BarChart3 },
    { label: 'Shop Settings', path: '/seller/profile', icon: Settings },
  ];

  // ✅ Extract avatar/logo with fallback checks across user and shop objects
  const avatarUrl = 
    user?.avatar_url || 
    user?.logo_url || 
    user?.shop?.logo_url || 
    (user?.shop?.logo_path ? `http://localhost:8000/storage/${user.shop.logo_path}` : null);

  // ✅ Extract display name & shop name dynamically
  const displayName = user?.full_name || user?.name || 'Seller';
  const shopName = user?.shop?.name || user?.shop?.shop_name || 'Seller Hub';

  return (
    <div className="sl-root">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="sl-backdrop"
        />
      )}

      {/* Sidebar */}
      <aside className={`sl-sidebar sidebar-desktop ${sidebarOpen ? 'open' : ''}`}>
        <div>
          {/* Header Branding */}
          <div className="sl-brand-container">
            <div className="sl-brand-logo">
              <span className="sl-star">☆</span>
              <span className="sl-brand-text">BDR Cultural Cloth </span>
            </div>
            <button 
              onClick={() => setSidebarOpen(false)}
              className="close-mobile-btn sl-close-btn"
            >
              <X size={20} />
            </button>
          </div>

          {/* Nav Items */}
          <nav className="sl-nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `sl-nav-item ${isActive ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="sl-footer">
          <button onClick={handleLogout} className="sl-logout-btn">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Layout Area */}
      <div className="main-content-offset sl-main">
        {/* Top Navbar */}
        <header className="sl-header">
          <div className="sl-header-left">
            <button 
              onClick={() => setSidebarOpen(true)} 
              className="menu-mobile-btn sl-menu-btn"
            >
              <Menu size={24} />
            </button>
            <div className="sl-search-box">
              <Search size={16} color="#78716C" />
              <input 
                type="text" 
                placeholder="Search catalog, orders..." 
                className="sl-search-input"
              />
            </div>
          </div>

          <div className="sl-header-actions">
            {/* Notification Icon Button */}
            <button type="button" className="sl-bell-btn" title="Notifications">
              <Bell size={20} color="#1C1917" />
              <span className="sl-bell-dot" />
            </button>

            <div className="sl-divider" />

            {/* Clickable Shop Profile Badge */}
            <Link to="/seller/profile" className="sl-profile-card" title="View Shop Profile">
              <div className="sl-avatar">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Profile Avatar" className="sl-avatar-img" />
                ) : (
                  <span>{displayName.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="sl-profile-info">
                <span className="sl-profile-name">{displayName}</span>
                <span className="sl-profile-shop">{shopName}</span>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="sl-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};