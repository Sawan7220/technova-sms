import { Router } from 'express';
import { login, register, logout, refreshToken, getMe, forgotPassword, resetPassword } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected routes
router.post('/register', authenticate, authorize(['SUPER_ADMIN', 'ADMIN']), register);
router.get('/me', authenticate, getMe);

export default router;
