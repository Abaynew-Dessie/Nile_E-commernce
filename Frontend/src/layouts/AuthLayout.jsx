import React from 'react';
import { Link } from 'react-router-dom';

export const AuthLayout = ({ children }) => {
  return (
    <div className="auth-container">
      <div className="auth-header-bar" />
      
      <Link to="/" className="auth-brand-logo">
        <span className="auth-brand-star">★</span>
        <span>Cultural Cloth</span>
      </Link>

      <div className="auth-corner-top-right" />
      <div className="auth-corner-bottom-left" />

      <main className="auth-card">
        {children}
      </main>
    </div>
  );
};