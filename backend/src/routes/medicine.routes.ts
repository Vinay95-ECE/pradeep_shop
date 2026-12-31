import { Router } from 'express';
import multer from 'multer';
import { medicineController } from '../controllers/medicine.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const upload = multer({ limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit
const router = Router();

router.get('/', medicineController.getMedicines);
router.get('/:id', medicineController.getMedicineById);

router.post('/', authenticate, requirePermission('medicines.create'), medicineController.createMedicine);
router.put('/:id', authenticate, requirePermission('medicines.update'), medicineController.updateMedicine);
router.post('/upload-image', authenticate, requirePermission('medicines.create'), upload.single('image'), medicineController.uploadImage);
router.post('/bulk-import', authenticate, requirePermission('medicines.create'), medicineController.bulkImport);

export default router;
