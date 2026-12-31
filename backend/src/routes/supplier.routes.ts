import { Router } from 'express';
import { supplierController } from '../controllers/supplier.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('inventory.read'), supplierController.getSuppliers);
router.post('/', requirePermission('inventory.manage'), supplierController.createSupplier);
router.put('/:id', requirePermission('inventory.manage'), supplierController.updateSupplier);

export default router;
