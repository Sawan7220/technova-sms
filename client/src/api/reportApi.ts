import apiClient from './apiClient';

export const reportApi = {
  getStudentReport: async () => {
    const res = await apiClient.get('/reports/students');
    return res.data;
  },
  getAttendanceReport: async (viewType: string = 'student') => {
    const res = await apiClient.get(`/reports/attendance?viewType=${viewType}`);
    return res.data;
  },
  getPerformanceReport: async (sortBy: string = 'gpa', order: string = 'desc') => {
    const res = await apiClient.get(`/reports/performance?sortBy=${sortBy}&order=${order}`);
    return res.data;
  },
  getInternshipReport: async () => {
    const res = await apiClient.get('/reports/internships');
    return res.data;
  },
  getCertificateReport: async () => {
    const res = await apiClient.get('/reports/certificates');
    return res.data;
  },
  getFeeReport: async () => {
    const res = await apiClient.get('/reports/fees');
    return res.data;
  }
};
