import apiClient from './apiClient';

export interface AttendanceRecord {
  studentId: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
  remarks?: string;
}

export interface BulkAttendancePayload {
  subjectId: string;
  date: string;
  records: AttendanceRecord[];
}

export interface FacultyAttendanceRecord {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  designation: string;
  dob: string;
  phone: string;
  profilePhoto: string;
  department: {
    id: string;
    name: string;
    code: string;
  };
  subjects: Array<{
    id: string;
    name: string;
    code: string;
  }>;
  attendance: {
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE' | 'ON_DUTY';
    checkIn?: string;
    checkOut?: string;
    remarks?: string;
  };
}

export const attendanceApi = {
  markBulk: async (payload: BulkAttendancePayload) => {
    const response = await apiClient.post('/attendance/bulk', payload);
    return response.data;
  },

  getBySubjectAndDate: async (subjectId: string, date: string) => {
    const response = await apiClient.get('/attendance/subject-date', {
      params: { subjectId, date }
    });
    return response.data;
  },

  getStudentSummary: async (studentId?: string) => {
    const url = studentId ? `/attendance/student/${studentId}` : '/attendance/student';
    const response = await apiClient.get(url);
    return response.data;
  },

  getFacultyRoster: async (date?: string) => {
    const response = await apiClient.get('/attendance/faculty-roster', {
      params: { date }
    });
    return response.data;
  },

  markFacultyAttendance: async (data: {
    facultyId: string;
    date: string;
    status: string;
    checkIn?: string;
    remarks?: string;
  }) => {
    const response = await apiClient.post('/attendance/faculty-mark', data);
    return response.data;
  }
};
