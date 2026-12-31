import { Schema, model, Document } from 'mongoose';

export interface IPathologyBooking extends Document {
  bookingId: string;
  patientId: Schema.Types.ObjectId;
  tests: Schema.Types.ObjectId[];
  bookingDate: Date;
  timeSlot: string;
  totalAmount: number;
  paymentStatus: 'PENDING' | 'PAID';
  status:
    | 'BOOKED'
    | 'CONFIRMED'
    | 'SAMPLE_COLLECTION'
    | 'SAMPLE_RECEIVED'
    | 'PROCESSING'
    | 'RESULT_READY'
    | 'VERIFIED'
    | 'REPORT_RELEASED'
    | 'CANCELLED';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const pathologyBookingSchema = new Schema<IPathologyBooking>(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    tests: [{ type: Schema.Types.ObjectId, ref: 'PathologyTest', required: true }],
    bookingDate: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    totalAmount: { type: Number, required: true },
    paymentStatus: { type: String, enum: ['PENDING', 'PAID'], default: 'PENDING' },
    status: {
      type: String,
      enum: [
        'BOOKED',
        'CONFIRMED',
        'SAMPLE_COLLECTION',
        'SAMPLE_RECEIVED',
        'PROCESSING',
        'RESULT_READY',
        'VERIFIED',
        'REPORT_RELEASED',
        'CANCELLED'
      ],
      default: 'BOOKED',
      index: true
    },
    notes: { type: String }
  },
  { timestamps: true }
);

export const PathologyBooking = model<IPathologyBooking>('PathologyBooking', pathologyBookingSchema);
