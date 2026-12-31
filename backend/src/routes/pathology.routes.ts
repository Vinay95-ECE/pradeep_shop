import { Router } from 'express';
import { pathologyController } from '../controllers/pathology.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.get('/tests', pathologyController.getTests);

router.use(authenticate);

router.post('/tests', requirePermission('pathology.manage'), pathologyController.createTest);
router.put('/tests/:id', requirePermission('pathology.manage'), pathologyController.updateTest);
router.delete('/tests/:id', requirePermission('pathology.manage'), pathologyController.deleteTest);

router.post('/book', pathologyController.bookAppointment);
router.get('/bookings', requirePermission('pathology.read'), pathologyController.getAllBookings);
router.get('/bookings/patient/:patientId?', pathologyController.getPatientBookings);
router.get('/bookings/:id', pathologyController.getBookingById);
router.patch('/bookings/:id/status', requirePermission('pathology.manage'), pathologyController.updateBookingStatus);

router.get('/samples', requirePermission('pathology.manage'), pathologyController.getLabSamples);
router.patch('/samples/:id/status', requirePermission('pathology.manage'), pathologyController.updateSampleStatus);

export default router;
