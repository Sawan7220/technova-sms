import { Router } from 'express';
import { uploadDocument, getDocuments, updateVerificationStatus } from '../controllers/document.controller';
import { authenticate, authorize } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

router.use(authenticate);

router.get('/', getDocuments);
router.post('/', authorize(['STUDENT']), upload.single('documentFile'), uploadDocument);
router.put('/:id/verify', authorize(['SUPER_ADMIN', 'ADMIN', 'FACULTY']), updateVerificationStatus);

export default router;
