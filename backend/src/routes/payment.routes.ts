import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.post('/initiate', paymentController.initiate);
router.post('/verify', paymentController.verify);
router.post('/:paymentId/refund', requirePermission('orders.manage'), paymentController.refund);

export default router;
