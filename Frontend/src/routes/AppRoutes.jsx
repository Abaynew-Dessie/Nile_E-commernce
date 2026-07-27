import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '../pages/auth/Login';
import { Register } from '../pages/auth/Register';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { GuestRoute } from '../components/common/GuestRoute';
import { SellerLayout } from '../layouts/SellerLayout';

// Import actual sprint pages
import { SellerDashboard } from '../pages/seller/SellerDashboard';
import { ProductList } from '../pages/seller/ProductList';
import { AddProduct } from '../pages/seller/AddProduct';
import { Inventory } from '../pages/seller/Inventory';
import { Orders } from '../pages/seller/Orders';
import { Settings } from '../pages/seller/Settings';
import { Notifications } from '../pages/seller/Notifications';
import { Analytics } from '../pages/seller/Analytics';
import { Reviews } from '../pages/seller/Reviews';
import { BuyerHome } from '../pages/buyer/BuyerHome';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* 1. Guest-Only Routes (Login / Register) */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* 2. Public / Buyer Home Route (Accessible by everyone) */}
      <Route path="/" element={<BuyerHome />} />

      {/* 3. Protected Seller Routes */}
      <Route element={<ProtectedRoute allowedRole="seller" />}>
        <Route path="/seller" element={<SellerLayout />}>
          <Route index element={<Navigate to="/seller/dashboard" replace />} />
          
          {/* Active Sprint Pages */}
          <Route path="dashboard" element={<SellerDashboard />} />
          <Route path="products" element={<ProductList />} />
          <Route path="products/new" element={<AddProduct />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="orders" element={<Orders />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="reviews" element={<Reviews />} />

          {/* Unified Settings & Shop Profile */}
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Settings />} />
          
          {/* Upcoming Modules */}
          <Route path="customers" element={<div>Customers Module</div>} />
        </Route>
      </Route>

      {/* 4. Safe Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};