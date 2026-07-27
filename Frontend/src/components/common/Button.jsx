import React from 'react';

export const Button = ({ children, variant = 'primary', loading, ...props }) => {
  return (
    <button className={`btn btn-${variant}`} disabled={loading} {...props}>
      {loading ? 'Processing...' : children}
    </button>
  );
};