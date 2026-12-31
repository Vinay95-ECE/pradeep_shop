import { Response, NextFunction } from 'express';
import { patientService } from '../services/patient.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class PatientController {
  getPatients = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;
      const result = await patientService.getPatients({ page, limit, search });
      return sendSuccess(res, result.patients, 'Patients list fetched', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  };

  getPatientById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const patientId = req.params.patientId as string;
      const patient = await patientService.getPatientById(patientId);
      return sendSuccess(res, patient, 'Patient details fetched');
    } catch (error) {
      next(error);
    }
  };

  updatePatient = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const patientId = req.params.patientId as string;
      const patient = await patientService.updatePatient(patientId, req.body);
      return sendSuccess(res, patient, 'Patient details updated');
    } catch (error) {
      next(error);
    }
  };
}

export const patientController = new PatientController();
