import apiClient from './apiClient';
import axios from 'axios';

export const certificateApi = {
  issue: async (data: FormData) => {
    // using FormData for file uploads
    const res = await apiClient.post('/certificates', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  getAll: async () => {
    const res = await apiClient.get('/certificates');
    return res.data;
  },

  verify: async (certificateId: string) => {
    // Use raw axios to avoid attaching auth token since this is public
    const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const res = await axios.get(`${baseURL}/certificates/verify/${certificateId}`);
    return res.data;
  }
};
