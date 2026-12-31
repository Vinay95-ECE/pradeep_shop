import { Router } from 'express';
import { categoryController } from '../controllers/category.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.get('/', categoryController.getCategories);
router.post('/', authenticate, requirePermission('medicines.create'), categoryController.createCategory);
router.put('/:id', authenticate, requirePermission('medicines.update'), categoryController.updateCategory);

export default router;
