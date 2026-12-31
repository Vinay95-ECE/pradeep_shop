import { Supplier } from '../models/Supplier.model';
import { NotFoundError } from '../errors/AppError';

export class SupplierService {
  async getSuppliers() {
    return Supplier.find({ status: 'ACTIVE' }).sort({ name: 1 });
  }

  async createSupplier(data: any) {
    return Supplier.create(data);
  }

  async updateSupplier(id: string, data: any) {
    const supplier = await Supplier.findByIdAndUpdate(id, data, { new: true });
    if (!supplier) throw new NotFoundError('Supplier not found');
    return supplier;
  }
}

export const supplierService = new SupplierService();
