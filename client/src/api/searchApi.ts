import apiClient from './apiClient';

export interface SearchFilters {
  q?: string;
  page?: number;
  limit?: number;
  departmentId?: string;
  courseId?: string;
  year?: string;
  semester?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export const searchApi = {
  globalSearch: async (filters: SearchFilters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        params.append(key, value.toString());
      }
    });
    const res = await apiClient.get(`/search?${params.toString()}`);
    return res.data;
  }
};
