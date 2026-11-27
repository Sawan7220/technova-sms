import express from 'express';
import { authenticate } from '../middleware/auth';
import { getAllFaculty, getFacultyProfile, updateFacultyProfile } from '../controllers/faculty.controller';

const router = express.Router();

router.use(authenticate);

router.get('/', getAllFaculty);
router.get('/profile', getFacultyProfile);
router.put('/profile', updateFacultyProfile);

export default router;
