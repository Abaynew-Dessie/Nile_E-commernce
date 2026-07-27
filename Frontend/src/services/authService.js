import api from './api';

export const authService = {
  /**
   * User Login (Works for Sellers & Buyers)
   */
  async login(credentials) {
    const response = await api.post('/auth/login', {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  /**
   * Register Seller (Handles FormData / Multipart File Uploads)
   */
  async registerSeller(formData) {
    const response = await api.post('/auth/register/seller', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Register Buyer
   */
  async registerBuyer(data) {
    const response = await api.post('/auth/register/buyer', data);
    return response.data;
  },

  /**
   * Get Current Authenticated User Details
   */
  async getMe() {
    const response = await api.get('/auth/me');
    return response.data;
  },

  /**
   * Logout User
   */
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout request failed:', err);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
};