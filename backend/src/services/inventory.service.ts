import { Medicine } from '../models/Medicine.model';
import { InventoryTransaction } from '../models/InventoryTransaction.model';
import { BadRequestError, NotFoundError } from '../errors/AppError';

export class InventoryService {
  async adjustStock(data: {
    medicineId: string;
    type: 'PURCHASE' | 'SALE' | 'ADJUSTMENT' | 'DAMAGE' | 'EXPIRY' | 'PURCHASE_RETURN' | 'SALES_RETURN';
    quantityChange: number;
    performedBy: string;
    remarks?: string;
    referenceId?: string;
  }) {
    const medicine = await Medicine.findById(data.medicineId);
    if (!medicine) throw new NotFoundError('Medicine not found');

    const stockBefore = medicine.stock;
    const stockAfter = stockBefore + data.quantityChange;

    if (stockAfter < 0) {
      throw new BadRequestError(`Cannot deduct ${Math.abs(data.quantityChange)} units. Current stock is ${stockBefore}`);
    }

    // Atomic update stock
    const updated = await Medicine.findByIdAndUpdate(
      data.medicineId,
      { stock: stockAfter },
      { new: true }
    );
    // Emit real‑time inventory update via Socket.IO
    const { getSocketIO } = require('../sockets/socket.server');
    const io = getSocketIO();
    if (io) {
      io.emit('inventory:update', { medicineId: data.medicineId, stock: stockAfter });
    }

    const transaction = await InventoryTransaction.create({
      medicineId: data.medicineId,
      type: data.type,
      quantityChange: data.quantityChange,
      stockBefore,
      stockAfter,
      referenceId: data.referenceId,
      performedBy: data.performedBy,
      remarks: data.remarks
    });

    return { medicine: updated, transaction };
  }

  async getTransactions(params: { page?: number; limit?: number; medicineId?: string; type?: string }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (params.medicineId) filter.medicineId = params.medicineId;
    if (params.type) filter.type = params.type;

    const [transactions, total] = await Promise.all([
      InventoryTransaction.find(filter)
        .populate('medicineId', 'name SKU brandName')
        .populate('performedBy', 'email firstName lastName')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      InventoryTransaction.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit);
    return { transactions, pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrevious: page > 1 } };
  }

  async getLowStockAlerts() {
    return Medicine.find({
      $expr: { $lte: ['$stock', '$minimumStock'] },
      status: 'ACTIVE'
    }).populate('category', 'name');
  }

  async getExpiringMedicines(daysThreshold: number = 60) {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);

    return Medicine.find({
      expiryDate: { $lte: thresholdDate },
      status: 'ACTIVE'
    }).sort({ expiryDate: 1 });
  }
}

export const inventoryService = new InventoryService();
