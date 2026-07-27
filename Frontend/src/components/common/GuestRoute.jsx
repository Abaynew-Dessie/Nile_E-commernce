import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const GuestRoute = () => {
  const { user, loading } = useAuth();

  // If auth is still initializing, don't render or redirect yet
  if (loading) {
    return <div>Loading...</div>;
  }

  // If user is logged in, redirect them away from login/register pages
  if (user) {
    const redirectPath = user.role === 'seller' ? '/seller/dashboard' : '/';
    return <Navigate to={redirectPath} replace />;
  }

  // Otherwise, render the child route (Login / Register)
  return <Outlet />;
};