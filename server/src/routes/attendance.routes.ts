import { Router } from 'express';
import { 
  markBulkAttendance, 
  getAttendanceBySubjectAndDate, 
  getStudentAttendanceSummary,
  getFacultyAttendanceRoster,
  markFacultyAttendance
} from '../controllers/attendance.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Faculty & Admin Routes for Student Classroom Attendance
router.post('/bulk', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), markBulkAttendance);
router.get('/subject-date', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), getAttendanceBySubjectAndDate);

// Faculty Attendance & Daily Duty Roster Routes
router.get('/faculty-roster', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), getFacultyAttendanceRoster);
router.post('/faculty-mark', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), markFacultyAttendance);

// Student & Admin/Faculty Routes
router.get('/student', getStudentAttendanceSummary);
router.get('/student/:studentId', getStudentAttendanceSummary);

export default router;
