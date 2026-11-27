import apiClient from './apiClient';

export interface ProjectData {
  title: string;
  description: string;
  category: string;
  techStack: string[];
  mentorId?: string;
  startDate: string;
  endDate?: string;
  githubUrl?: string;
  liveUrl?: string;
}

export const projectApi = {
  create: async (data: ProjectData) => {
    const res = await apiClient.post('/projects', data);
    return res.data;
  },
  
  getAll: async (params?: any) => {
    const res = await apiClient.get('/projects', { params });
    return res.data;
  },
  
  getById: async (id: string) => {
    const res = await apiClient.get(`/projects/${id}`);
    return res.data;
  },
  
  updateStatus: async (id: string, data: { status?: string; evaluation?: string; marks?: number }) => {
    const res = await apiClient.patch(`/projects/${id}/status`, data);
    return res.data;
  },
  
  addMember: async (id: string, data: { studentId: string; role?: string }) => {
    const res = await apiClient.post(`/projects/${id}/members`, data);
    return res.data;
  },
  
  addMilestone: async (id: string, data: { title: string; description?: string; dueDate: string }) => {
    const res = await apiClient.post(`/projects/${id}/milestones`, data);
    return res.data;
  },
  
  updateMilestoneStatus: async (id: string, milestoneId: string, status: string) => {
    const res = await apiClient.patch(`/projects/${id}/milestones/${milestoneId}/status`, { status });
    return res.data;
  },
  
  addFeedback: async (id: string, feedback: string) => {
    const res = await apiClient.post(`/projects/${id}/feedback`, { feedback });
    return res.data;
  }
};
