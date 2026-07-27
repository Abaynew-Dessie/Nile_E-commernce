import api from './api';

export const orderService = {
  /**
   * Get orders list with search & status filter
   */
  async getOrders(params = {}) {
    const response = await api.get('/seller/orders', { params });
    return response.data;
  },

  /**
   * Get order details by ID
   */
  async getOrderById(id) {
    const response = await api.get(`/seller/orders/${id}`);
    return response.data;
  },

  /**
   * Update order status
   */
  async updateStatus(id, status) {
    const response = await api.patch(`/seller/orders/${id}/status`, { status });
    return response.data;
  },
};