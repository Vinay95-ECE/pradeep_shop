import { Response, NextFunction } from 'express';
import { prescriptionService } from '../services/prescription.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { BadRequestError } from '../errors/AppError';

export class PrescriptionController {
  uploadPrescription = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.file) throw new BadRequestError('Prescription file missing');
      const patientId = req.body.patientId || req.user!.patientId;
      if (!patientId) throw new BadRequestError('Patient ID required');

      const rx = await prescriptionService.uploadPrescription({
        patientId,
        fileBuffer: req.file.buffer,
        originalFileName: req.file.originalname,
        mimeType: req.file.mimetype,
        doctorName: req.body.doctorName
      });

      return sendSuccess(res, rx, 'Prescription uploaded successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  getPatientPrescriptions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const patientId = (req.params.patientId as string) || req.user!.patientId;
      const list = await prescriptionService.getPatientPrescriptions(patientId!);
      return sendSuccess(res, list, 'Patient prescriptions fetched');
    } catch (error) {
      next(error);
    }
  };

  getPrescriptionById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const rx = await prescriptionService.getPrescriptionById(id);
      return sendSuccess(res, rx, 'Prescription details fetched');
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const { status, notes } = req.body;
      const updated = await prescriptionService.updatePrescriptionStatus(id, status, req.user!.userId, notes);
      return sendSuccess(res, updated, `Prescription status updated to ${status}`);
    } catch (error) {
      next(error);
    }
  };

  getPending = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const pending = await prescriptionService.getPendingPrescriptions();
      return sendSuccess(res, pending, 'Pending prescriptions list fetched');
    } catch (error) {
      next(error);
    }
  };
}

export const prescriptionController = new PrescriptionController();
