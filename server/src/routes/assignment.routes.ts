import { Router } from 'express';
import { createAssignment, getAssignments, submitAssignment, evaluateSubmission, getSubmissions } from '../controllers/assignment.controller';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

router.use(authenticate);

router.get('/', getAssignments);
router.get('/:id/submissions', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), getSubmissions);
router.post('/', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), upload.single('attachment'), createAssignment);
router.post('/:id/submit', authorize(['STUDENT']), upload.single('submission'), submitAssignment);
router.post('/evaluate/:submissionId', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), evaluateSubmission);

export default router;
