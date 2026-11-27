import { Router } from 'express';
import { createTask, getTasks, updateTaskStatus } from '../controllers/task.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getTasks);
router.post('/', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), createTask);
router.patch('/:id/status', updateTaskStatus);

export default router;
