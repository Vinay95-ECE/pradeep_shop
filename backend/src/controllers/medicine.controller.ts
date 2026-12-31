import { Request, Response, NextFunction } from 'express';
import { medicineService } from '../services/medicine.service';
import { mediaService } from '../services/media.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class MedicineController {
  getMedicines = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;
      const category = req.query.category as string;
      const status = req.query.status as string;
      const prescriptionOnly = req.query.prescriptionOnly === 'true';

      const result = await medicineService.getMedicines({ page, limit, search, category, status, prescriptionOnly });
      return sendSuccess(res, result.medicines, 'Medicines fetched', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  };

  getMedicineById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const medicine = await medicineService.getMedicineById(id);
      return sendSuccess(res, medicine, 'Medicine details fetched');
    } catch (error) {
      next(error);
    }
  };

  createMedicine = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const medicine = await medicineService.createMedicine(req.body, req.user!.userId);
      return sendSuccess(res, medicine, 'Medicine added successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  updateMedicine = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const medicine = await medicineService.updateMedicine(id, req.body);
      return sendSuccess(res, medicine, 'Medicine updated successfully');
    } catch (error) {
      next(error);
    }
  };

  uploadImage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) return sendSuccess(res, null, 'No image file uploaded');
      const upload = await mediaService.uploadPublicImage(req.file.buffer, 'medicines');
      return sendSuccess(res, upload, 'Image uploaded to Cloudinary');
    } catch (error) {
      next(error);
    }
  };

  bulkImport = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { rows } = req.body;
      const results = await medicineService.bulkImportMedicines(rows || [], req.user!.userId);
      return sendSuccess(res, results, 'Bulk import complete');
    } catch (error) {
      next(error);
    }
  };
}

export const medicineController = new MedicineController();
