import api from './api';

export const inventoryService = {
  async getInventory(params = {}) {
    const response = await api.get('/seller/inventory', { params });
    return response.data;
  },

  async updateQuantity(id, payload) {
    const response = await api.patch(`/seller/inventory/${id}`, payload);
    return response.data;
  },
};