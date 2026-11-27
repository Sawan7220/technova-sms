import apiClient from './apiClient';

export const internshipApi = {
  getAll: async () => {
    const res = await apiClient.get('/internships');
    return res.data;
  },

  create: async (data: FormData) => {
    const res = await apiClient.post('/internships', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  updateStatus: async (id: string, data: any) => {
    const res = await apiClient.put(`/internships/${id}`, data);
    return res.data;
  },

  uploadCompletion: async (id: string, data: FormData) => {
    const res = await apiClient.put(`/internships/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  }
};
