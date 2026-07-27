import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import './Register.css';

export const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Form & Step States
  const [role, setRole] = useState('buyer'); // 'buyer' or 'seller'
  const [step, setStep] = useState(1);       // 1 = Personal, 2 = Business
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Password Visibility States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form Fields State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: 'Male',
    phone: '',
    location: '',
    shopName: '',
    shopNumber: '',
    shopDescription: '', // Now Optional
    license: null,         // Now Required for Sellers
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData((prev) => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleRoleSwitch = (selectedRole) => {
    setRole(selectedRole);
    setStep(1);
    setError('');
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword || !formData.gender) {
      setError('Please fill in all required personal information fields.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (role === 'buyer') {
      submitBuyerRegistration();
    } else {
      setStep(2);
    }
  };

  // Submit Buyer Registration
  const submitBuyerRegistration = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/v1/auth/register/buyer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          password_confirmation: formData.confirmPassword,
          gender: formData.gender,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Buyer registration failed');

      if (login) login(data.user, data.token);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Submit Seller Registration
  const submitSellerRegistration = async (e) => {
    e.preventDefault();
    setError('');

    // Ensure business license file is selected
    if (!formData.license) {
      setError('Business License is required for seller registration.');
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();
      payload.append('fullName', formData.fullName);
      payload.append('email', formData.email);
      payload.append('password', formData.password);
      payload.append('password_confirmation', formData.confirmPassword);
      payload.append('gender', formData.gender);
      payload.append('phone', formData.phone);
      payload.append('location', formData.location);
      payload.append('shopName', formData.shopName);
      payload.append('shopNumber', formData.shopNumber);
      if (formData.shopDescription) {
        payload.append('shopDescription', formData.shopDescription);
      }
      payload.append('license', formData.license);

      const response = await fetch('http://localhost:8000/api/v1/auth/register/seller', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: payload,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Seller registration failed');

      if (login) login(data.user, data.token);
      navigate('/seller/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <h2>Create an Account</h2>

      <div className="role-toggle-tabs">
        <button
          type="button"
          className={role === 'buyer' ? 'active' : ''}
          onClick={() => handleRoleSwitch('buyer')}
        >
          Register as Buyer
        </button>
        <button
          type="button"
          className={role === 'seller' ? 'active' : ''}
          onClick={() => handleRoleSwitch('seller')}
        >
          Register as Seller
        </button>
      </div>

      {error && <div className="error-alert">{error}</div>}

      {/* STEP 1: Personal Info */}
      {step === 1 && (
        <form onSubmit={handleNextStep} className="form-step">
          <h3>Personal Information</h3>

          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={formData.fullName}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <div className="password-field-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password (min 8 characters)"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="toggle-password-btn"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <div className="password-field-wrapper">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="toggle-password-btn"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
            >
              {showConfirmPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <select name="gender" value={formData.gender} onChange={handleChange}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Registering...' : role === 'buyer' ? 'Register' : 'Next'}
          </button>
        </form>
      )}

      {/* STEP 2: Business Info (Sellers Only) */}
      {step === 2 && role === 'seller' && (
        <form onSubmit={submitSellerRegistration} className="form-step">
          <h3>Business Information</h3>

          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="location"
            placeholder="Location / City"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="shopName"
            placeholder="Shop Name"
            value={formData.shopName}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="shopNumber"
            placeholder="Shop Number / Address"
            value={formData.shopNumber}
            onChange={handleChange}
            required
          />

          {/* Shop Description - Now Optional */}
          <textarea
            name="shopDescription"
            placeholder="Shop Description (Optional)"
            value={formData.shopDescription}
            onChange={handleChange}
          />

          {/* Custom File Upload Box with Icon - REQUIRED */}
          <div className="file-upload-container">
            <label className="file-upload-label">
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
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <span className="upload-text">
                {formData.license ? (
                  <strong>Selected: {formData.license.name}</strong>
                ) : (
                  <>
                    Upload Business License <span className="required-star">*</span>
                  </>
                )}
              </span>
              <span className="upload-subtext">PDF, PNG, JPG (Max 5MB)</span>
              <input
                type="file"
                name="license"
                onChange={handleChange}
                accept=".pdf,.png,.jpg,.jpeg"
                required
              />
            </label>
          </div>

          <div className="btn-group">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setStep(1)}
            >
              Back
            </button>

            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>
      )}

      <p className="login-link">
        Already have an account? <Link to="/login">Log In</Link>
      </p>
    </div>
  );
};