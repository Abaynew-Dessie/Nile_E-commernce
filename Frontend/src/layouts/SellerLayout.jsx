import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Boxes,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import './SellerLayout.css';

export const SellerLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/seller/dashboard', icon: LayoutDashboard },
    { label: 'Products', path: '/seller/products', icon: ShoppingBag },
    { label: 'Orders', path: '/seller/orders', icon: ShoppingCart },
    { label: 'Messages', path: '/seller/messages', icon: MessageSquare },
    { label: 'Inventory', path: '/seller/inventory', icon: Boxes },
    { label: 'Customers', path: '/seller/customers', icon: Users },
    { label: 'Reviews', path: '/seller/reviews', icon: Star },
    { label: 'Analytics', path: '/seller/analytics', icon: BarChart3 },
    { label: 'Shop Settings', path: '/seller/profile', icon: Settings },
  ];

  const avatarUrl =
    user?.avatar_url ||
    user?.logo_url ||
    user?.shop?.logo_url ||
    (user?.shop?.logo_path
      ? `${(import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '')}/uploads/${user.shop.logo_path}`
      : null);

  const displayName = user?.full_name || user?.name || 'Seller';
  const shopName = user?.shop?.name || user?.shop?.shop_name || 'Seller Hub';

  return (
    <div className="sl-root">
      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="sl-backdrop" />}

      <aside className={`sl-sidebar sidebar-desktop ${sidebarOpen ? 'open' : ''}`}>
        <div>
          <div className="sl-brand-container">
            <Link to="/" className="sl-brand-logo">
              <span className="sl-star">☆</span>
              <span className="sl-brand-text">Bahir Dar Cloth</span>
            </Link>
            <button type="button" onClick={() => setSidebarOpen(false)} className="close-mobile-btn sl-close-btn">
              <X size={20} />
            </button>
          </div>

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

        <div className="sl-footer">
          <button type="button" onClick={handleLogout} className="sl-logout-btn">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="main-content-offset sl-main">
        <header className="sl-header">
          <div className="sl-header-left">
            <button type="button" onClick={() => setSidebarOpen(true)} className="menu-mobile-btn sl-menu-btn">
              <Menu size={24} />
            </button>
            <Link to="/" className="sl-search-box" style={{ textDecoration: 'none' }}>
              <Search size={16} color="#78716C" />
              <span style={{ color: '#78716C', fontSize: '0.85rem' }}>View storefront</span>
            </Link>
          </div>

          <div className="sl-header-actions">
            <Link to="/seller/notifications" className="sl-bell-btn" title="Notifications">
              <Bell size={20} color="#1C1917" />
            </Link>

            <div className="sl-divider" />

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

        <main className="sl-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
