import { Router } from 'express';
import { popupController } from '../controllers/popup.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.get('/active', popupController.getActive);
router.post('/:id/metric', popupController.trackMetric);

router.use(authenticate);

router.get('/', requirePermission('marketing.read'), popupController.getAll);
router.post('/', requirePermission('marketing.create'), popupController.createPopup);

export default router;
