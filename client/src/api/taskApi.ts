import apiClient from './apiClient';

export const taskApi = {
  create: async (data: any) => { const res = await apiClient.post('/tasks', data); return res.data; },
  getAll: async (params?: any) => { const res = await apiClient.get('/tasks', { params }); return res.data; },
  updateStatus: async (id: string, data: { status?: string, completionPercentage?: number, remarks?: string }) => {
    const res = await apiClient.patch(`/tasks/${id}/status`, data); return res.data;
  },
  delete: async (id: string) => { const res = await apiClient.delete(`/tasks/${id}`); return res.data; },
};
