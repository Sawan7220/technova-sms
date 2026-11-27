import { Router } from 'express';
import { globalSearch } from '../controllers/search.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Apply auth middleware. Let's make it accessible to ADMIN for now (or all authenticated users)
router.use(authenticate);

router.get('/', globalSearch);

export default router;
