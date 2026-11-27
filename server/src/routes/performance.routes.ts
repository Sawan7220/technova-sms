import express from 'express';
import { authenticate } from '../middleware/auth';
import { getPerformance, addPerformance, getWeights, updateWeights } from '../controllers/performance.controller';

const router = express.Router();

router.use(authenticate);

router.get('/weights', getWeights);
router.put('/weights', updateWeights);

router.get('/:studentId', getPerformance);
router.post('/', addPerformance);

export default router;
