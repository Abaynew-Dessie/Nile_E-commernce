import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '../pages/auth/Login';
import { Register } from '../pages/auth/Register';
import { ProtectedRoute } from '../components/common/ProtectedRoute';
import { GuestRoute } from '../components/common/GuestRoute';
import { SellerLayout } from '../layouts/SellerLayout';

import { SellerDashboard } from '../pages/seller/SellerDashboard';
import { ProductList } from '../pages/seller/ProductList';
import { AddProduct } from '../pages/seller/AddProduct';
import { Inventory } from '../pages/seller/Inventory';
import { Orders } from '../pages/seller/Orders';
import { Messages } from '../pages/seller/Message';
import { Settings } from '../pages/seller/Settings';
import { Notifications } from '../pages/seller/Notifications';
import { Analytics } from '../pages/seller/Analytics';
import { Reviews } from '../pages/seller/Reviews';

import { BuyerHome } from '../pages/buyer/BuyerHome';
import { ProductDetail } from '../pages/buyer/ProductDetail';
import { ShopPage } from '../pages/buyer/ShopPage';
import { Cart } from '../pages/buyer/Cart';
import { Checkout } from '../pages/buyer/Checkout';
import { BuyerOrders } from '../pages/buyer/BuyerOrders';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Public storefront */}
      <Route path="/" element={<BuyerHome />} />
      <Route path="/product/:slug" element={<ProductDetail />} />
      <Route path="/shops/:id" element={<ShopPage />} />
      <Route path="/cart" element={<Cart />} />

      {/* Signed-in customers */}
      <Route element={<ProtectedRoute />}>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<BuyerOrders />} />
      </Route>

      {/* Seller workspace */}
      <Route element={<ProtectedRoute allowedRoles={['seller']} />}>
        <Route path="/seller" element={<SellerLayout />}>
          <Route index element={<Navigate to="/seller/dashboard" replace />} />
          <Route path="dashboard" element={<SellerDashboard />} />
          <Route path="products" element={<ProductList />} />
          <Route path="products/new" element={<AddProduct />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="orders" element={<Orders />} />
          <Route path="messages" element={<Messages />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Settings />} />
          <Route path="customers" element={<div>Customers Module</div>} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
