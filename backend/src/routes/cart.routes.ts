import { Router } from 'express';
import { cartController } from '../controllers/cart.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// All cart operations require an authenticated user
router.use(authenticate);
router.get('/', cartController.getCart);
router.post('/add', cartController.addItem);
router.post('/remove', cartController.removeItem);
router.post('/clear', cartController.clearCart);

export default router;
