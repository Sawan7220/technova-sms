import apiClient from './apiClient';

export const notificationApi = {
  getMyNotifications: async () => {
    const res = await apiClient.get('/notifications');
    return res.data;
  },

  markAsRead: async (id: string) => {
    const res = await apiClient.put(`/notifications/${id}/read`);
    return res.data;
  },

  markAllAsRead: async () => {
    const res = await apiClient.put('/notifications/read-all');
    return res.data;
  },

  sendNotification: async (data: FormData) => {
    const res = await apiClient.post('/notifications/send', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  }
};
