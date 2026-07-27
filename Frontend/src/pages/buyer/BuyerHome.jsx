import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './BuyerHome.css'; // Optional styling

export const BuyerHome = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="buyer-home-container">
      {/* Navigation / Header */}
      <header className="buyer-header">
        <div className="logo">
          <h2>MarketPlace</h2>
        </div>

        <nav className="nav-links">
          <span>Welcome, <strong>{user?.fullName || user?.full_name || 'Buyer'}</strong>!</span>
          
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="buyer-content">
        <section className="hero-section">
          <h1>Discover Amazing Products</h1>
          <p>Shop from top verified sellers in your area.</p>
        </section>

        {/* Placeholder for Product Catalog */}
        <section className="products-grid">
          <h3>Featured Products</h3>
          <p>Product listing coming soon...</p>
        </section>
      </main>
    </div>
  );
};