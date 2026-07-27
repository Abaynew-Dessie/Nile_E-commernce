import api from './api';

export const productService = {
  async getProducts(params = {}) {
    const response = await api.get('/seller/products', { params });
    return response.data;
  },

  async getCategories() {
    const response = await api.get('/categories');
    return response.data;
  },

  async createProduct(formData) {
    const response = await api.post('/seller/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  async deleteProduct(id) {
    const response = await api.delete(`/seller/products/${id}`);
    return response.data;
  },
};