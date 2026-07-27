import api from './api';

export const shopService = {
  /**
   * Get shop profile details
   */
  async getProfile() {
    const response = await api.get('/seller/shop');
    return response.data;
  },

  /**
   * Update shop profile with multipart form data
   */
  async updateProfile(formData) {
    const response = await api.post('/seller/shop', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};