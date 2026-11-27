import { Router } from 'express';
import { 
  getFeeCategories, createFeeCategory, 
  getFeeStructures, createFeeStructure, editFeeStructure, toggleFeeStructureStatus, duplicateFeeStructure,
  getStudentFees, assignFeeToStudent, getMyFees 
} from '../controllers/fee.controller';
import { 
  getPayments, recordManualPayment, 
  createPaymentOrder, verifyPayment 
} from '../controllers/payment.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// Student Routes
router.get('/my-fees', authorize('STUDENT'), getMyFees);
router.post('/pay/order', authorize('STUDENT'), createPaymentOrder);
router.post('/pay/verify', authorize('STUDENT'), verifyPayment);

// Admin Routes
router.get('/categories', authorize('SUPER_ADMIN', 'ADMIN'), getFeeCategories);
router.post('/categories', authorize('SUPER_ADMIN', 'ADMIN'), createFeeCategory);

router.get('/structures', authorize('SUPER_ADMIN', 'ADMIN'), getFeeStructures);
router.post('/structures', authorize('SUPER_ADMIN', 'ADMIN'), createFeeStructure);
router.put('/structures/:id', authorize('SUPER_ADMIN', 'ADMIN'), editFeeStructure);
router.patch('/structures/:id/status', authorize('SUPER_ADMIN', 'ADMIN'), toggleFeeStructureStatus);
router.post('/structures/:id/duplicate', authorize('SUPER_ADMIN', 'ADMIN'), duplicateFeeStructure);

router.get('/student-fees', authorize('SUPER_ADMIN', 'ADMIN'), getStudentFees);
router.post('/student-fees/assign', authorize('SUPER_ADMIN', 'ADMIN'), assignFeeToStudent);

router.get('/payments', authorize('SUPER_ADMIN', 'ADMIN'), getPayments);
router.post('/payments/manual', authorize('SUPER_ADMIN', 'ADMIN'), recordManualPayment);

export default router;
