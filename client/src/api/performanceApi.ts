import apiClient from './apiClient';

export const performanceApi = {
  getWeights: async () => {
    const res = await apiClient.get('/performance/weights');
    return res.data;
  },
  
  updateWeights: async (data: any) => {
    const res = await apiClient.put('/performance/weights', data);
    return res.data;
  },
  
  getByStudent: async (studentId: string) => {
    const res = await apiClient.get(`/performance/${studentId}`);
    return res.data;
  },
  
  addPerformance: async (data: any) => {
    const res = await apiClient.post('/performance', data);
    return res.data;
  }
};
