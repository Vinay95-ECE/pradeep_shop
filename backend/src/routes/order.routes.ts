import { Router } from 'express';
import { orderController } from '../controllers/order.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.post('/calculate', orderController.calculateCart);
router.post('/create', orderController.createOrder);
router.get('/patient/:patientId?', orderController.getPatientOrders);
router.get('/:id', orderController.getOrderById);
router.patch('/:id/status', requirePermission('orders.manage'), orderController.updateStatus);

export default router;
