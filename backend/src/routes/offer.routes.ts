import { Router } from 'express';
import { offerController } from '../controllers/offer.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.get('/active', offerController.getActive);

router.use(authenticate);

router.get('/', requirePermission('marketing.read'), offerController.getOffers);
router.post('/', requirePermission('marketing.create'), offerController.createOffer);
router.put('/:id', requirePermission('marketing.update'), offerController.updateOffer);

export default router;
