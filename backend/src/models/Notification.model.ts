import { Schema, model, Document } from 'mongoose';

export interface INotification extends Document {
  userId: Schema.Types.ObjectId;
  title: string;
  message: string;
  type: 'ORDER' | 'PAYMENT' | 'PRESCRIPTION' | 'PATHOLOGY' | 'REPORT' | 'SYSTEM' | 'PROMOTION';
  referenceId?: string;
  isRead: boolean;
  readAt?: Date;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['ORDER', 'PAYMENT', 'PRESCRIPTION', 'PATHOLOGY', 'REPORT', 'SYSTEM', 'PROMOTION'],
      required: true,
      index: true
    },
    referenceId: { type: String },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Notification = model<INotification>('Notification', notificationSchema);
