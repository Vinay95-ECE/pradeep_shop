import { Request, Response, NextFunction } from 'express';
import { supplierService } from '../services/supplier.service';
import { sendSuccess } from '../utils/response.util';

export class SupplierController {
  getSuppliers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const suppliers = await supplierService.getSuppliers();
      return sendSuccess(res, suppliers, 'Suppliers fetched');
    } catch (error) {
      next(error);
    }
  };

  createSupplier = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const supplier = await supplierService.createSupplier(req.body);
      return sendSuccess(res, supplier, 'Supplier created', 201);
    } catch (error) {
      next(error);
    }
  };

  updateSupplier = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const supplier = await supplierService.updateSupplier(id, req.body);
      return sendSuccess(res, supplier, 'Supplier updated');
    } catch (error) {
      next(error);
    }
  };
}

export const supplierController = new SupplierController();
