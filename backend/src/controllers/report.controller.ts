import { Response, NextFunction } from 'express';
import { reportService } from '../services/report.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class ReportController {
  enterResults = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { bookingId, testId, patientId, parameters, remarks } = req.body;
      const report = await reportService.enterResults({
        bookingId,
        testId,
        patientId,
        parameters,
        remarks,
        pathologistId: req.user!.userId
      });
      return sendSuccess(res, report, 'Test results entered successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  verifyAndRelease = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const reportId = req.params.reportId as string;
      const report = await reportService.verifyAndReleaseReport(reportId, req.user!.userId);
      return sendSuccess(res, report, 'Report verified, PDF generated, uploaded to private S3, and released');
    } catch (error) {
      next(error);
    }
  };

  getPatientReports = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const patientId = (req.params.patientId as string) || req.user!.patientId;
      const reports = await reportService.getPatientReleasedReports(patientId!);
      return sendSuccess(res, reports, 'Patient pathology reports fetched');
    } catch (error) {
      next(error);
    }
  };

  getReportById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const reportId = req.params.reportId as string;
      const report = await reportService.getReportById(reportId, req.user!.userId, req.user!.role);
      return sendSuccess(res, report, 'Report details and secure pre-signed download link fetched');
    } catch (error) {
      next(error);
    }
  };

  sendToPatient = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const reportId = req.params.reportId as string;
      const { channel } = req.body;
      const log = await reportService.sendReportToPatient(reportId, req.user!.userId, channel);
      return sendSuccess(res, log, 'Report dispatched to patient');
    } catch (error) {
      next(error);
    }
  };

  getDeliveryLogs = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const reportId = req.params.reportId as string;
      const logs = await reportService.getDeliveryLogs(reportId);
      return sendSuccess(res, logs, 'Report delivery audit logs fetched');
    } catch (error) {
      next(error);
    }
  };
}

export const reportController = new ReportController();
