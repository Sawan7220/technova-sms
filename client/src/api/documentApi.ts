import apiClient from './apiClient';

export const documentApi = {
  getAll: async () => {
    const res = await apiClient.get('/documents');
    return res.data;
  },

  upload: async (data: FormData) => {
    const res = await apiClient.post('/documents', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  verify: async (id: string, status: string) => {
    const res = await apiClient.put(`/documents/${id}/verify`, { status });
    return res.data;
  }
};
