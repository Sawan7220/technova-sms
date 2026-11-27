import apiClient from './apiClient';

export const feeApi = {
  // Admin endpoints
  getCategories: async () => {
    const res = await apiClient.get('/fees/categories');
    return res.data;
  },
  createCategory: async (data: any) => {
    const res = await apiClient.post('/fees/categories', data);
    return res.data;
  },
  getStructures: async () => {
    const res = await apiClient.get('/fees/structures');
    return res.data;
  },
  createStructure: async (data: any) => {
    const res = await apiClient.post('/fees/structures', data);
    return res.data;
  },
  updateStructure: async (id: string, data: any) => {
    const res = await apiClient.put(`/fees/structures/${id}`, data);
    return res.data;
  },
  toggleStructureStatus: async (id: string) => {
    const res = await apiClient.patch(`/fees/structures/${id}/status`);
    return res.data;
  },
  duplicateStructure: async (id: string, academicYear?: string) => {
    const res = await apiClient.post(`/fees/structures/${id}/duplicate`, { academicYear });
    return res.data;
  },
  getStudentFees: async () => {
    const res = await apiClient.get('/fees/student-fees');
    return res.data;
  },
  assignFee: async (data: any) => {
    const res = await apiClient.post('/fees/student-fees/assign', data);
    return res.data;
  },
  getPayments: async () => {
    const res = await apiClient.get('/fees/payments');
    return res.data;
  },
  recordManualPayment: async (data: any) => {
    const res = await apiClient.post('/fees/payments/manual', data);
    return res.data;
  },

  // Student endpoints
  getMyFees: async () => {
    const res = await apiClient.get('/fees/my-fees');
    return res.data;
  },
  createPaymentOrder: async (data: any) => {
    const res = await apiClient.post('/fees/pay/order', data);
    return res.data;
  },
  verifyPayment: async (data: any) => {
    const res = await apiClient.post('/fees/pay/verify', data);
    return res.data;
  }
};
