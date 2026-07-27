import api from './api';

export const analyticsService = {
  async getSummary() {
    const response = await api.get('/seller/analytics/summary');
    return response.data;
  },
};