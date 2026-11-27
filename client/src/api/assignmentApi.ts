import apiClient from './apiClient';

export const assignmentApi = {
  getAll: async (subjectId?: string) => {
    const params = subjectId ? `?subjectId=${subjectId}` : '';
    const response = await apiClient.get(`/assignments${params}`);
    return response.data;
  },
  create: async (formData: FormData) => {
    const response = await apiClient.post('/assignments', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  getSubmissions: async (assignmentId: string) => {
    const response = await apiClient.get(`/assignments/${assignmentId}/submissions`);
    return response.data;
  },
  submit: async (assignmentId: string, formData: FormData) => {
    const response = await apiClient.post(`/assignments/${assignmentId}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  evaluate: async (submissionId: string, data: { marks: number; feedback?: string }) => {
    const response = await apiClient.post(`/assignments/evaluate/${submissionId}`, data);
    return response.data;
  }
};
