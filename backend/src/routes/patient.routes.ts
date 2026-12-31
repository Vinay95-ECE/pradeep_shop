import { Router } from 'express';
import { patientController } from '../controllers/patient.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';
import { verifyPatientOwnership } from '../middleware/idor.middleware';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('patients.read'), patientController.getPatients);
router.get('/:patientId', verifyPatientOwnership('patientId'), patientController.getPatientById);
router.put('/:patientId', verifyPatientOwnership('patientId'), patientController.updatePatient);

export default router;
