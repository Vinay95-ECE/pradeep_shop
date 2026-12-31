import { Router } from 'express';
import { inventoryController } from '../controllers/inventory.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.post('/adjust', requirePermission('inventory.manage'), inventoryController.adjustStock);
router.get('/transactions', requirePermission('inventory.read'), inventoryController.getTransactions);
router.get('/low-stock', requirePermission('inventory.read'), inventoryController.getLowStockAlerts);
router.get('/expiring', requirePermission('inventory.read'), inventoryController.getExpiringMedicines);

export default router;
