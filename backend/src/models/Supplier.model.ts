import { Schema, model, Document } from 'mongoose';

export interface ISupplier extends Document {
  name: string;
  company: string;
  phone: string;
  email: string;
  address?: string;
  gstNumber?: string;
  status: 'ACTIVE' | 'INACTIVE';
}

const supplierSchema = new Schema<ISupplier>(
  {
    name: { type: String, required: true },
    company: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    address: { type: String },
    gstNumber: { type: String },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
  },
  { timestamps: true }
);

export const Supplier = model<ISupplier>('Supplier', supplierSchema);
