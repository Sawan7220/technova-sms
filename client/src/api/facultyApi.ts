import apiClient from './apiClient';

export interface FacultyProfileData {
  id?: string;
  userId?: string;
  employeeId?: string;
  firstName: string;
  lastName: string;
  designation?: string;
  dob?: string | null;
  qualification?: string;
  phone?: string;
  profilePhoto?: string;
  departmentId?: string;
  department?: {
    id: string;
    name: string;
    code: string;
  };
  subjects?: Array<{
    id: string;
    name: string;
    code: string;
  }>;
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const facultyApi = {
  getAll: async (params?: any) => {
    const res = await apiClient.get('/faculty', { params });
    return res.data;
  },
  getProfile: async () => {
    const res = await apiClient.get('/faculty/profile');
    return res.data;
  },
  updateProfile: async (data: Partial<FacultyProfileData>) => {
    const res = await apiClient.put('/faculty/profile', data);
    return res.data;
  },
};
