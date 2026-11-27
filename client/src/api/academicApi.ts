import apiClient from './apiClient';

export const academicApi = {
  // Departments
  getDepartments: async () => {
    const response = await apiClient.get('/academic/departments');
    return response.data;
  },
  createDepartment: async (data: any) => {
    const response = await apiClient.post('/academic/departments', data);
    return response.data;
  },
  updateDepartment: async (id: string, data: any) => {
    const response = await apiClient.put(`/academic/departments/${id}`, data);
    return response.data;
  },
  deleteDepartment: async (id: string) => {
    const response = await apiClient.delete(`/academic/departments/${id}`);
    return response.data;
  },
  
  // Courses
  getCourses: async (departmentId?: string) => {
    const params = departmentId ? { departmentId } : {};
    const response = await apiClient.get('/academic/courses', { params });
    return response.data;
  },
  createCourse: async (data: any) => {
    const response = await apiClient.post('/academic/courses', data);
    return response.data;
  },
  updateCourse: async (id: string, data: any) => {
    const response = await apiClient.put(`/academic/courses/${id}`, data);
    return response.data;
  },
  deleteCourse: async (id: string) => {
    const response = await apiClient.delete(`/academic/courses/${id}`);
    return response.data;
  },

  // Subjects
  getSubjects: async (courseId?: string, semester?: number) => {
    const params: any = {};
    if (courseId) params.courseId = courseId;
    if (semester) params.semester = semester;
    
    const response = await apiClient.get('/academic/subjects', { params });
    return response.data;
  },
  createSubject: async (data: any) => {
    const response = await apiClient.post('/academic/subjects', data);
    return response.data;
  },
  updateSubject: async (id: string, data: any) => {
    const response = await apiClient.put(`/academic/subjects/${id}`, data);
    return response.data;
  },
  deleteSubject: async (id: string) => {
    const response = await apiClient.delete(`/academic/subjects/${id}`);
    return response.data;
  },

  // Faculties
  getFaculties: async () => {
    const response = await apiClient.get('/academic/faculties');
    return response.data;
  }
};
