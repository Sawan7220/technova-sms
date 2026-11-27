import { z } from 'zod';

export const createStudentSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  dob: z.string(),
  phone: z.string().min(10, 'Valid phone number required'),
  address: z.string().optional(),
  studentId: z.string().min(1, 'Student ID is required'),
  rollNumber: z.string().optional(),
  departmentId: z.string().uuid(),
  courseId: z.string().uuid(),
  year: z.number().int().min(1).max(5),
  semester: z.number().int().min(1).max(10),
  admissionDate: z.string(),
  graduationYear: z.number().int().optional(),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  guardianEmail: z.string().email().optional().or(z.literal('')),
  guardianAddress: z.string().optional(),
  profilePhoto: z.string().optional(),
});

export const updateStudentSchema = createStudentSchema.partial().extend({
  status: z.enum(['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED']).optional(),
});
