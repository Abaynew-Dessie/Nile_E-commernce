import api from './api';

export const reviewService = {
  async getReviews() {
    const response = await api.get('/seller/reviews');
    return response.data;
  },

  async sendReply(reviewId, replyText) {
    const response = await api.post(`/seller/reviews/${reviewId}/reply`, { reply: replyText });
    return response.data;
  },
};