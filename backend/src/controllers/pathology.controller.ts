import { Request, Response, NextFunction } from 'express';
import { pathologyService } from '../services/pathology.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { BadRequestError, ForbiddenError } from '../errors/AppError';
import { Role } from '../types/roles';

export class PathologyController {
  getTests = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;
      const category = req.query.category as string;
      const result = await pathologyService.getTests({ page, limit, search, category });
      return sendSuccess(res, result.tests, 'Pathology tests fetched', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  };

  createTest = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const test = await pathologyService.createTest(req.body);
      return sendSuccess(res, test, 'Pathology test created', 201);
    } catch (error) {
      next(error);
    }
  };

  updateTest = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const test = await pathologyService.updateTest(id, req.body);
      return sendSuccess(res, test, 'Pathology test updated');
    } catch (error) {
      next(error);
    }
  };

  deleteTest = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      await pathologyService.deleteTest(id);
      return sendSuccess(res, null, 'Pathology test deleted');
    } catch (error) {
      next(error);
    }
  };

  bookAppointment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (req.user!.role !== Role.PATIENT && !req.body.patientId) {
        throw new ForbiddenError('Admin and staff accounts cannot book tests for themselves');
      }
      const patientId = req.body.patientId || req.user!.patientId;
      if (!patientId) throw new BadRequestError('Patient ID required');

      const booking = await pathologyService.bookAppointment({
        patientId,
        tests: req.body.tests,
        bookingDate: new Date(req.body.bookingDate),
        timeSlot: req.body.timeSlot,
        notes: req.body.notes
      });

      return sendSuccess(res, booking, 'Pathology test booked successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  getAllBookings = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const list = await pathologyService.getAllBookings();
      return sendSuccess(res, list, 'All pathology bookings fetched');
    } catch (error) {
      next(error);
    }
  };

  getPatientBookings = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const patientId = (req.params.patientId as string) || req.user!.patientId;
      const list = await pathologyService.getPatientBookings(patientId!);
      return sendSuccess(res, list, 'Patient bookings fetched');
    } catch (error) {
      next(error);
    }
  };

  getBookingById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const booking = await pathologyService.getBookingById(id);
      return sendSuccess(res, booking, 'Booking details fetched');
    } catch (error) {
      next(error);
    }
  };

  updateBookingStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const { status } = req.body;
      const updated = await pathologyService.updateBookingStatus(id, status);
      return sendSuccess(res, updated, `Booking status updated to ${status}`);
    } catch (error) {
      next(error);
    }
  };

  getLabSamples = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const samples = await pathologyService.getLabSamples();
      return sendSuccess(res, samples, 'Lab samples fetched');
    } catch (error) {
      next(error);
    }
  };

  updateSampleStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const { status, collectorName } = req.body;
      const sample = await pathologyService.updateSampleStatus(id, status, collectorName);
      return sendSuccess(res, sample, `Sample status updated to ${status}`);
    } catch (error) {
      next(error);
    }
  };
}

export const pathologyController = new PathologyController();
