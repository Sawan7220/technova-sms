import { Router } from 'express';
import { issueCertificate, verifyCertificate, getAllCertificates } from '../controllers/certificate.controller';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

// Public verification route
router.get('/verify/:certificateId', verifyCertificate);

// Protected routes
router.use(authenticate);
router.get('/', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), getAllCertificates);
router.post('/', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), upload.single('certificateFile'), issueCertificate);

export default router;
