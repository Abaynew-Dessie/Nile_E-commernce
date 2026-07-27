import api from './api';

export const notificationService = {
  async getNotifications() {
    const response = await api.get('/seller/notifications');
    return response.data;
  },

  async markAsRead(id) {
    const response = await api.patch(`/seller/notifications/${id}/read`);
    return response.data;
  },

  async markAllAsRead() {
    const response = await api.patch('/seller/notifications/read-all');
    return response.data;
  }
};