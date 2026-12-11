import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../../layouts/AuthLayout';
import { Input } from '../../components/common/Input';
import { personalInfoSchema, businessInfoSchema } from '../../validation/authSchema';
import { authService } from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';
import './Register.css';

const errorText = (err) => {
  const data = err.response?.data;
  if (data?.errors) return Object.values(data.errors).flat().join(' ');
  return data?.message || 'Registration failed. Please check your details.';
};

const personalResolver = zodResolver(personalInfoSchema);
const businessResolver = zodResolver(businessInfoSchema);

export const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const [role, setRole] = useState(searchParams.get('role') === 'seller' ? 'seller' : 'buyer');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const stepRef = useRef(step);
  stepRef.current = step;

  // Validates step 1 with the personal schema and step 2 with the business schema.
  const resolver = (values, context, options) =>
    (stepRef.current === 2 ? businessResolver : personalResolver)(values, context, options);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm({
    resolver,
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      gender: 'Male',
      phone: '',
      location: '',
      shopName: '',
      shopNumber: '',
      shopDescription: '',
      license: null,
    },
  });

  const licenseFile = watch('license')?.[0] ?? null;
  const shopDescription = watch('shopDescription') || '';

  const handleRoleSwitch = (selectedRole) => {
    setRole(selectedRole);
    setStep(1);
    setServerError('');
    clearErrors();
  };

  const handleStepOne = () => setStep(2);

  const submitBuyer = async (data) => {
    setServerError('');
    setLoading(true);

    try {
      const response = await authService.registerBuyer({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        password_confirmation: data.confirmPassword,
        gender: data.gender,
      });
      login(response.user, response.token);
      navigate('/');
    } catch (err) {
      setServerError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  const submitSeller = async (data) => {
    setServerError('');
    setLoading(true);

    try {
      const payload = new FormData();
      payload.append('fullName', data.fullName);
      payload.append('email', data.email);
      payload.append('password', data.password);
      payload.append('password_confirmation', data.confirmPassword);
      payload.append('gender', data.gender);
      payload.append('phone', data.phone);
      payload.append('location', data.location);
      payload.append('shopName', data.shopName);
      payload.append('shopNumber', data.shopNumber);
      if (data.shopDescription) payload.append('shopDescription', data.shopDescription);
      payload.append('license', data.license[0]);

      const response = await authService.registerSeller(payload);
      login(response.user, response.token);
      navigate('/seller/dashboard');
    } catch (err) {
      setServerError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = handleSubmit(
    step === 2 ? submitSeller : role === 'seller' ? handleStepOne : submitBuyer
  );

  return (
    <AuthLayout>
      <div className="register-heading">
        <h2 className="auth-card-title">Create your account</h2>
        <p className="auth-subtitle">
          {role === 'seller'
            ? 'Open your shop and start selling authentic woven cloth.'
            : 'Join the marketplace to discover authentic cultural cloth.'}
        </p>
      </div>

      <div className="role-toggle-tabs" role="tablist" aria-label="Account type">
        <button
          type="button"
          role="tab"
          aria-selected={role === 'buyer'}
          className={role === 'buyer' ? 'active' : ''}
          onClick={() => handleRoleSwitch('buyer')}
        >
          Buyer
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={role === 'seller'}
          className={role === 'seller' ? 'active' : ''}
          onClick={() => handleRoleSwitch('seller')}
        >
          Seller
        </button>
      </div>

      {role === 'seller' && (
        <ol className="step-indicator" aria-label="Registration progress">
          <li className={step === 1 ? 'active' : 'completed'}>
            <span>1</span> Personal
          </li>
          <li className={step === 2 ? 'active' : ''}>
            <span>2</span> Business
          </li>
        </ol>
      )}

      {serverError && <div className="error-alert" role="alert">{serverError}</div>}

      <form onSubmit={onSubmit} noValidate>
        {step === 1 && (
          <>
            <Input
              label="Full Name"
              type="text"
              placeholder="e.g. Abebe Kebede"
              autoComplete="name"
              error={errors.fullName}
              {...register('fullName')}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              error={errors.email}
              {...register('email')}
            />

            <div className="input-group">
              <label className="input-label" htmlFor="password">Password</label>
              <div className="password-field-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  className={`input-field ${errors.password ? 'input-error' : ''}`}
                  {...register('password')}
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password ? (
                <span className="error-message">{errors.password.message}</span>
              ) : (
                <span className="field-hint">
                  At least 8 characters, with uppercase, lowercase and a number.
                </span>
              )}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="confirmPassword">Confirm Password</label>
              <div className="password-field-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`}
                  {...register('confirmPassword')}
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className="error-message">{errors.confirmPassword.message}</span>
              )}
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="gender">Gender</label>
              <select
                id="gender"
                className={`input-field ${errors.gender ? 'input-error' : ''}`}
                {...register('gender')}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              {errors.gender && <span className="error-message">{errors.gender.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
              {loading ? 'Processing...' : role === 'seller' ? 'Continue' : 'Create Account'}
            </button>
          </>
        )}

        {step === 2 && role === 'seller' && (
          <>
            <div className="input-group">
              <label className="input-label" htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={10}
                placeholder="10-digit phone number"
                className={`input-field ${errors.phone ? 'input-error' : ''}`}
                {...register('phone')}
                onChange={(event) =>
                  setValue('phone', event.target.value.replace(/\D/g, '').slice(0, 10), {
                    shouldValidate: true,
                  })
                }
              />
              {errors.phone && <span className="error-message">{errors.phone.message}</span>}
            </div>

            <Input
              label="Location / City"
              type="text"
              placeholder="e.g. Bahir Dar"
              error={errors.location}
              {...register('location')}
            />

            <Input
              label="Shop Name"
              type="text"
              placeholder="Your shop name"
              error={errors.shopName}
              {...register('shopName')}
            />

            <Input
              label="Shop Number / Address"
              type="text"
              placeholder="Shop number or street address"
              error={errors.shopNumber}
              {...register('shopNumber')}
            />

            <div className="input-group">
              <label className="input-label" htmlFor="shopDescription">
                Shop Description <span className="label-optional">(optional)</span>
              </label>
              <textarea
                id="shopDescription"
                className={`input-field register-textarea ${errors.shopDescription ? 'input-error' : ''}`}
                placeholder="Tell customers what makes your cloth unique"
                maxLength={500}
                {...register('shopDescription')}
              />
              <div className="field-footer">
                {errors.shopDescription && (
                  <span className="error-message">{errors.shopDescription.message}</span>
                )}
                <span className="field-hint">{shopDescription.length}/500</span>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="license">
                Business License <span className="required-star">*</span>
              </label>
              <label className={`file-upload-label ${errors.license ? 'input-error' : ''}`}>
                <svg
                  className="upload-icon"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                {licenseFile ? (
                  <span className="upload-text upload-text-selected">{licenseFile.name}</span>
                ) : (
                  <span className="upload-text">Click to upload your license</span>
                )}
                <span className="upload-subtext">PDF, PNG or JPG (max 5MB)</span>
                <input
                  id="license"
                  type="file"
                  className="hidden-file-input"
                  accept=".pdf,.png,.jpg,.jpeg"
                  {...register('license')}
                />
              </label>
              {errors.license && <span className="error-message">{errors.license.message}</span>}
            </div>

            <div className="btn-group">
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </div>
          </>
        )}
      </form>

      <p className="auth-footer-prompt">
        Already have an account? <Link to="/login" className="auth-link">Log in</Link>
      </p>
    </AuthLayout>
  );
};
