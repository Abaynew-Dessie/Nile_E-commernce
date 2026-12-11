import api from './api';

export const storefrontService = {
  async getProducts(params = {}) {
    const response = await api.get('/products', { params });
    return response.data;
  },

  async getProduct(slug) {
    const response = await api.get(`/products/${slug}`);
    return response.data;
  },

  async getCategories() {
    const response = await api.get('/categories');
    return response.data;
  },

  async getShops() {
    const response = await api.get('/shops');
    return response.data;
  },

  async getShop(id) {
    const response = await api.get(`/shops/${id}`);
    return response.data;
  },

  async placeOrder(payload) {
    const response = await api.post('/buyer/orders', payload);
    return response.data;
  },

  async getMyOrders() {
    const response = await api.get('/buyer/orders');
    return response.data;
  },

  async addReview(productId, payload) {
    const response = await api.post(`/products/${productId}/reviews`, payload);
    return response.data;
  },
};
