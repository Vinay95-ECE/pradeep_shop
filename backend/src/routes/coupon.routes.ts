import { Router } from 'express';
import { couponController } from '../controllers/coupon.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.post('/validate', couponController.validate);

router.use(authenticate);

router.get('/', requirePermission('coupon.manage'), couponController.getCoupons);
router.post('/', requirePermission('coupon.manage'), couponController.createCoupon);

export default router;
