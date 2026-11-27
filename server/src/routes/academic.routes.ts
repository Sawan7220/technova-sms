import { Router } from 'express';
import { 
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getCourses, createCourse, updateCourse, deleteCourse,
  getSubjects, createSubject, updateSubject, deleteSubject,
  getFaculties
} from '../controllers/academic.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Departments
router.get('/departments', getDepartments);
router.post('/departments', authorize(['SUPER_ADMIN', 'ADMIN']), createDepartment);
router.put('/departments/:id', authorize(['SUPER_ADMIN', 'ADMIN']), updateDepartment);
router.delete('/departments/:id', authorize(['SUPER_ADMIN', 'ADMIN']), deleteDepartment);

// Courses
router.get('/courses', getCourses);
router.post('/courses', authorize(['SUPER_ADMIN', 'ADMIN']), createCourse);
router.put('/courses/:id', authorize(['SUPER_ADMIN', 'ADMIN']), updateCourse);
router.delete('/courses/:id', authorize(['SUPER_ADMIN', 'ADMIN']), deleteCourse);

// Subjects
router.get('/subjects', getSubjects);
router.post('/subjects', authorize(['SUPER_ADMIN', 'ADMIN']), createSubject);
router.put('/subjects/:id', authorize(['SUPER_ADMIN', 'ADMIN']), updateSubject);
router.delete('/subjects/:id', authorize(['SUPER_ADMIN', 'ADMIN']), deleteSubject);

// Faculties (For Assignment)
router.get('/faculties', authorize(['SUPER_ADMIN', 'ADMIN']), getFaculties);

export default router;
