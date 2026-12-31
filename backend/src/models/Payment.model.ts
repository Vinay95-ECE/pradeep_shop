import { Schema, model, Document } from 'mongoose';

export interface IPayment extends Document {
  paymentId: string;
  orderId?: Schema.Types.ObjectId;
  bookingId?: Schema.Types.ObjectId;
  patientId: Schema.Types.ObjectId;
  provider: 'RAZORPAY' | 'STRIPE' | 'COD';
  transactionId?: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  gatewayResponse?: any;
  refundId?: string;
  refundAmount?: number;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    paymentId: { type: String, required: true, unique: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'PathologyBooking', index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    provider: { type: String, enum: ['RAZORPAY', 'STRIPE', 'COD'], required: true },
    transactionId: { type: String, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'], default: 'PENDING', index: true },
    gatewayResponse: { type: Schema.Types.Mixed },
    refundId: { type: String },
    refundAmount: { type: Number }
  },
  { timestamps: true }
);

export const Payment = model<IPayment>('Payment', paymentSchema);
