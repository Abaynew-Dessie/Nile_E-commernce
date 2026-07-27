import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { loginSchema } from '../../validation/authSchema';
import { authService } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';

export const Login = () => {
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();
  const { saveSession } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (credentials) => {
    setLoading(true);
    setApiError('');
    try {
      const data = await authService.login(credentials);
      saveSession(data.user, data.token);

      // Route users dynamically according to backend response role
      if (data.user.role === 'seller') {
        navigate('/seller/dashboard');
      } else {
        navigate('/buyer/account');
      }
    } catch (err) {
      setApiError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="auth-card-title">
        <span className="auth-brand-star">☆</span> Login
      </h2>

      {apiError && <p className="error-message" style={{ textAlign: 'center', marginBottom: '1rem' }}>{apiError}</p>}

      <form onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Email"
          type="email"
          placeholder="@Enter Email"
          error={errors.email}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          placeholder="Password"
          error={errors.password}
          {...register('password')}
        />

        <div className="auth-meta-row">
          <label className="auth-checkbox-label">
            <input type="checkbox" {...register('rememberMe')} />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password" className="auth-link">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" loading={loading}>
          Login
        </Button>

        <div className="auth-footer-prompt">
          <p>Don't have an account? Register As</p>
          <div className="auth-role-links">
            <Link to="/register?role=buyer" className="auth-role-link">
              A Buyer
            </Link>
            <span>Or</span>
            <Link to="/register?role=seller" className="auth-role-link">
              A Seller
            </Link>
          </div>
        </div>
      </form>
    </AuthLayout>
  );
};