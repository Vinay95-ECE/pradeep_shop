import { Schema, model, Document } from 'mongoose';

export interface ILabSample extends Document {
  sampleId: string;
  bookingId: Schema.Types.ObjectId;
  patientId: Schema.Types.ObjectId;
  sampleType: string;
  collectionTime?: Date;
  receivedTime?: Date;
  collectorName?: string;
  status: 'PENDING' | 'COLLECTED' | 'RECEIVED' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

const labSampleSchema = new Schema<ILabSample>(
  {
    sampleId: { type: String, required: true, unique: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'PathologyBooking', required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    sampleType: { type: String, required: true },
    collectionTime: { type: Date },
    receivedTime: { type: Date },
    collectorName: { type: String },
    status: {
      type: String,
      enum: ['PENDING', 'COLLECTED', 'RECEIVED', 'PROCESSING', 'COMPLETED', 'REJECTED'],
      default: 'PENDING',
      index: true
    }
  },
  { timestamps: true }
);

export const LabSample = model<ILabSample>('LabSample', labSampleSchema);
