import { Router } from 'express';
import multer from 'multer';
import { prescriptionController } from '../controllers/prescription.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const upload = multer({ limits: { fileSize: 15 * 1024 * 1024 } }); // 15MB limit
const router = Router();

router.use(authenticate);

router.post('/upload', upload.single('prescription'), prescriptionController.uploadPrescription);
router.get('/patient/:patientId?', prescriptionController.getPatientPrescriptions);
router.get('/pending', requirePermission('inventory.manage'), prescriptionController.getPending);
router.get('/:id', prescriptionController.getPrescriptionById);
router.patch('/:id/status', requirePermission('inventory.manage'), prescriptionController.updateStatus);

export default router;
