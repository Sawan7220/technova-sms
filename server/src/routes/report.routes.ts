import { Router } from 'express';
import { 
  getStudentReport, 
  getAttendanceReport, 
  getPerformanceReport, 
  getInternshipReport, 
  getCertificateReport,
  getFeeReport
} from '../controllers/report.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Apply auth middleware
router.use(authenticate);

router.get('/students', authorize('SUPER_ADMIN', 'ADMIN'), getStudentReport);
router.get('/attendance', authorize('SUPER_ADMIN', 'ADMIN'), getAttendanceReport);
router.get('/performance', authorize('SUPER_ADMIN', 'ADMIN'), getPerformanceReport);
router.get('/internships', authorize('SUPER_ADMIN', 'ADMIN'), getInternshipReport);
router.get('/certificates', authorize('SUPER_ADMIN', 'ADMIN'), getCertificateReport);
router.get('/fees', authorize('SUPER_ADMIN', 'ADMIN'), getFeeReport);

export default router;
