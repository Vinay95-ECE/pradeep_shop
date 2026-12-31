import { Medicine, IMedicine } from '../models/Medicine.model';
import { InventoryTransaction } from '../models/InventoryTransaction.model';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export class MedicineService {
  async getMedicines(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: string;
    prescriptionOnly?: boolean;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (params.category) filter.category = params.category;
    if (params.status) filter.status = params.status;
    if (params.prescriptionOnly !== undefined) filter.prescriptionRequired = params.prescriptionOnly;

    if (params.search) {
      filter.$or = [
        { name: { $regex: params.search, $options: 'i' } },
        { genericName: { $regex: params.search, $options: 'i' } },
        { brandName: { $regex: params.search, $options: 'i' } },
        { SKU: { $regex: params.search, $options: 'i' } },
        { barcode: { $regex: params.search, $options: 'i' } }
      ];
    }

    const [medicines, total] = await Promise.all([
      Medicine.find(filter).populate('category', 'name slug').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Medicine.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit);
    return { medicines, pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrevious: page > 1 } };
  }

  async getMedicineById(medicineId: string) {
    const medicine = await Medicine.findById(medicineId).populate('category supplier');
    if (!medicine) throw new NotFoundError('Medicine not found');
    return medicine;
  }

  async createMedicine(data: any, userId: string) {
    const count = await Medicine.countDocuments();
    const medicineId = `MED-${10000 + count + 1}`;
    const sku = data.SKU || `SKU-${Date.now()}`;

    const medicine = await Medicine.create({
      ...data,
      medicineId,
      SKU: sku
    });

    // Record initial stock transaction if stock > 0
    if (medicine.stock > 0) {
      await InventoryTransaction.create({
        medicineId: medicine._id,
        type: 'PURCHASE',
        quantityChange: medicine.stock,
        stockBefore: 0,
        stockAfter: medicine.stock,
        performedBy: userId,
        remarks: 'Initial inventory record on creation'
      });
    }

    return medicine;
  }

  async updateMedicine(medicineId: string, updateData: any) {
    const medicine = await Medicine.findByIdAndUpdate(medicineId, updateData, { new: true });
    if (!medicine) throw new NotFoundError('Medicine not found');
    return medicine;
  }

  async bulkImportMedicines(rows: any[], userId: string) {
    const results = {
      importedCount: 0,
      failedRows: [] as Array<{ row: number; error: string }>
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      try {
        if (!row.name || !row.MRP || !row.sellingPrice || !row.category) {
          throw new Error('Missing required fields (name, MRP, sellingPrice, category)');
        }
        await this.createMedicine(row, userId);
        results.importedCount++;
      } catch (err: any) {
        results.failedRows.push({ row: i + 1, error: err.message });
      }
    }

    return results;
  }
}

export const medicineService = new MedicineService();
