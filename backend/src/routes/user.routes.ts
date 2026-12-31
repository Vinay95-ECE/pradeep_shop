import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('users.read'), userController.getUsers);
router.post('/', requirePermission('users.create'), userController.createUser);
router.patch('/:userId/role', requirePermission('users.update'), userController.updateRole);
router.patch('/:userId/status', requirePermission('users.update'), userController.toggleStatus);
router.get('/:userId/sessions', requirePermission('users.read'), userController.getSessions);

export default router;
