import { Router } from 'express';
import { createInternship, getInternships, updateInternship } from '../controllers/internship.controller';
import { authenticate } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

router.use(authenticate);

router.get('/', getInternships);
router.post('/', upload.single('offerLetterFile'), createInternship);
router.put('/:id', upload.single('completionCertificateFile'), updateInternship);

export default router;
