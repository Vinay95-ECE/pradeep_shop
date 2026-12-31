import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

// Admin / Pathologist list all reports
router.get('/', requirePermission('reports.read'), reportController.getAllReports);

// Pathologist parameter entry
router.post('/results', requirePermission('reports.create'), reportController.enterResults);

// Report Verification & Release (Only PATHOLOGIST / SUPER_ADMIN with reports.verify permission)
router.post('/:reportId/verify-release', requirePermission('reports.verify'), reportController.verifyAndRelease);

// View & Download Pathology Reports
router.get('/patient/:patientId?', reportController.getPatientReports);
router.get('/:reportId/pdf', reportController.downloadReportPdf);
router.get('/:reportId', reportController.getReportById);

// Send & Resend Report to Patient
router.post('/:reportId/send', requirePermission('reports.send'), reportController.sendToPatient);
router.get('/:reportId/delivery-logs', requirePermission('reports.send'), reportController.getDeliveryLogs);

export default router;
