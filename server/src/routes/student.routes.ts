import { Router } from 'express';
import { getStudents, getStudentById, createStudent, updateStudent, deleteStudent } from '../controllers/student.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All student routes require authentication
router.use(authenticate);

// Student listing and creation (Admins and Faculty)
router.get('/', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), getStudents);
router.post('/', authorize(['SUPER_ADMIN', 'ADMIN']), createStudent);

// Student detail operations
router.get('/:id', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY', 'STUDENT']), getStudentById);
router.put('/:id', authorize(['SUPER_ADMIN', 'ADMIN']), updateStudent);
router.delete('/:id', authorize(['SUPER_ADMIN', 'ADMIN']), deleteStudent);

export default router;
