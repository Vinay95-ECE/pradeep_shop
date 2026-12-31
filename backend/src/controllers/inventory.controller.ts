import { Response, NextFunction } from 'express';
import { inventoryService } from '../services/inventory.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class InventoryController {
  adjustStock = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { medicineId, type, quantityChange, remarks, referenceId } = req.body;
      const result = await inventoryService.adjustStock({
        medicineId,
        type,
        quantityChange,
        performedBy: req.user!.userId,
        remarks,
        referenceId
      });
      return sendSuccess(res, result, 'Inventory transaction completed', 201);
    } catch (error) {
      next(error);
    }
  };

  getTransactions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const medicineId = req.query.medicineId as string;
      const type = req.query.type as string;

      const result = await inventoryService.getTransactions({ page, limit, medicineId, type });
      return sendSuccess(res, result.transactions, 'Inventory transactions fetched', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  };

  getLowStockAlerts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const alerts = await inventoryService.getLowStockAlerts();
      return sendSuccess(res, alerts, 'Low stock alerts fetched');
    } catch (error) {
      next(error);
    }
  };

  getExpiringMedicines = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const days = parseInt(req.query.days as string) || 60;
      const list = await inventoryService.getExpiringMedicines(days);
      return sendSuccess(res, list, 'Expiring medicines fetched');
    } catch (error) {
      next(error);
    }
  };
}

export const inventoryController = new InventoryController();
