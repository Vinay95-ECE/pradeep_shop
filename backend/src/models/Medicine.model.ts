import { Schema, model, Document } from 'mongoose';

export interface IMedicine extends Document {
  medicineId: string;
  name: string;
  genericName: string;
  brandName: string;
  manufacturer: string;
  category: Schema.Types.ObjectId;
  description?: string;
  dosageForm: string;
  strength: string;
  prescriptionRequired: boolean;
  MRP: number;
  sellingPrice: number;
  taxPercent: number;
  SKU: string;
  barcode?: string;
  batchNumber: string;
  manufacturingDate?: Date;
  expiryDate: Date;
  stock: number;
  minimumStock: number;
  maximumStock: number;
  supplier?: Schema.Types.ObjectId;
  storageInstructions?: string;
  images: Array<{
    publicId: string;
    secureUrl: string;
  }>;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED';
  createdAt: Date;
  updatedAt: Date;
}

const medicineSchema = new Schema<IMedicine>(
  {
    medicineId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, index: true, trim: true },
    genericName: { type: String, required: true, index: true, trim: true },
    brandName: { type: String, required: true, trim: true },
    manufacturer: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    description: { type: String },
    dosageForm: { type: String, default: 'Tablet' },
    strength: { type: String, default: '500mg' },
    prescriptionRequired: { type: Boolean, default: false },
    MRP: { type: Number, required: true },
    sellingPrice: { type: Number, required: true },
    taxPercent: { type: Number, default: 12 },
    SKU: { type: String, required: true, unique: true, index: true },
    barcode: { type: String, index: true },
    batchNumber: { type: String, required: true },
    manufacturingDate: { type: Date },
    expiryDate: { type: Date, required: true, index: true },
    stock: { type: Number, required: true, default: 0, min: 0 },
    minimumStock: { type: Number, default: 10 },
    maximumStock: { type: Number, default: 1000 },
    supplier: { type: Schema.Types.ObjectId, ref: 'Supplier' },
    storageInstructions: { type: String, default: 'Store in a cool, dry place' },
    images: [
      {
        publicId: String,
        secureUrl: String
      }
    ],
    status: { type: String, enum: ['ACTIVE', 'INACTIVE', 'DISCONTINUED'], default: 'ACTIVE', index: true }
  },
  { timestamps: true }
);

medicineSchema.index({ name: 'text', genericName: 'text', brandName: 'text', SKU: 'text' });

export const Medicine = model<IMedicine>('Medicine', medicineSchema);
