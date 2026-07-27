import api from './api';

export const settingsService = {
  async getPayout() {
    const response = await api.get('/seller/settings/payout');
    return response.data;
  },

  async updatePayout(data) {
    const response = await api.put('/seller/settings/payout', data);
    return response.data;
  },

  async updatePassword(data) {
    const response = await api.put('/seller/settings/password', data);
    return response.data;
  },
};