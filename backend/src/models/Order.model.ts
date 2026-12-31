import { Schema, model, Document } from 'mongoose';

export interface IOrderItemSnapshot {
  medicineId: Schema.Types.ObjectId;
  name: string;
  SKU: string;
  quantity: number;
  unitPrice: number;
  tax: number;
  discount: number;
  finalPrice: number;
}

export interface IOrder extends Document {
  orderId: string;
  patientId: Schema.Types.ObjectId;
  items: IOrderItemSnapshot[];
  prescriptionId?: Schema.Types.ObjectId;
  subtotal: number;
  taxAmount: number;
  deliveryFee: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  status:
    | 'PENDING'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'READY_FOR_DISPATCH'
    | 'SHIPPED'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'RETURN_REQUESTED'
    | 'RETURNED'
    | 'REFUNDED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
  };
  idempotencyKey?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    items: [
      {
        medicineId: { type: Schema.Types.ObjectId, ref: 'Medicine', required: true },
        name: String,
        SKU: String,
        quantity: Number,
        unitPrice: Number,
        tax: Number,
        discount: Number,
        finalPrice: Number
      }
    ],
    prescriptionId: { type: Schema.Types.ObjectId, ref: 'Prescription' },
    subtotal: { type: Number, required: true },
    taxAmount: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        'PENDING',
        'CONFIRMED',
        'PROCESSING',
        'READY_FOR_DISPATCH',
        'SHIPPED',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED',
        'RETURN_REQUESTED',
        'RETURNED',
        'REFUNDED'
      ],
      default: 'PENDING',
      index: true
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
      index: true
    },
    shippingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      phone: String
    },
    idempotencyKey: { type: String, unique: true, sparse: true }
  },
  { timestamps: true }
);

export const Order = model<IOrder>('Order', orderSchema);
