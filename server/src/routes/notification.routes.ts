import { Router } from 'express';
import { getMyNotifications, markAsRead, markAllAsRead, sendNotification } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

router.use(authenticate);

router.get('/', getMyNotifications);
router.put('/read-all', markAllAsRead);
router.put('/:id/read', markAsRead);
router.post('/send', upload.single('attachment'), sendNotification);

export default router;
