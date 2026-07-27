import api from './api';

export const messageService = {
  async getConversations() {
    const response = await api.get('/seller/conversations');
    return response.data;
  },

  async getMessages(conversationId) {
    const response = await api.get(`/seller/messages/${conversationId}`);
    return response.data;
  },

  async sendMessage(conversationId, body) {
    const response = await api.post('/seller/messages', { conversation_id: conversationId, body });
    return response.data;
  }
};