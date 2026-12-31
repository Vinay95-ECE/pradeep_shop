import { Schema, model, Document } from 'mongoose';

export interface IInventoryTransaction extends Document {
  medicineId: Schema.Types.ObjectId;
  type: 'PURCHASE' | 'SALE' | 'ADJUSTMENT' | 'DAMAGE' | 'EXPIRY' | 'PURCHASE_RETURN' | 'SALES_RETURN';
  quantityChange: number; // positive for addition, negative for deduction
  stockBefore: number;
  stockAfter: number;
  referenceId?: string; // OrderId or PurchaseNo
  performedBy: Schema.Types.ObjectId;
  remarks?: string;
  createdAt: Date;
}

const inventoryTransactionSchema = new Schema<IInventoryTransaction>(
  {
    medicineId: { type: Schema.Types.ObjectId, ref: 'Medicine', required: true, index: true },
    type: {
      type: String,
      enum: ['PURCHASE', 'SALE', 'ADJUSTMENT', 'DAMAGE', 'EXPIRY', 'PURCHASE_RETURN', 'SALES_RETURN'],
      required: true,
      index: true
    },
    quantityChange: { type: Number, required: true },
    stockBefore: { type: Number, required: true },
    stockAfter: { type: Number, required: true },
    referenceId: { type: String },
    performedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    remarks: { type: String }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const InventoryTransaction = model<IInventoryTransaction>('InventoryTransaction', inventoryTransactionSchema);
