import { Schema, model, Document } from 'mongoose';

export interface IPrescription extends Document {
  prescriptionId: string;
  patientId: Schema.Types.ObjectId;
  storageKey: string; // Private S3 Key
  originalFileName: string;
  fileType: string;
  doctorName?: string;
  prescriptionDate?: Date;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  notes?: string;
  reviewedBy?: Schema.Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const prescriptionSchema = new Schema<IPrescription>(
  {
    prescriptionId: { type: String, required: true, unique: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    storageKey: { type: String, required: true },
    originalFileName: { type: String, required: true },
    fileType: { type: String, required: true },
    doctorName: { type: String },
    prescriptionDate: { type: Date },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'EXPIRED'], default: 'PENDING', index: true },
    notes: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date }
  },
  { timestamps: true }
);

export const Prescription = model<IPrescription>('Prescription', prescriptionSchema);
