import { Schema, model, Document } from 'mongoose';

export interface IReportDeliveryLog extends Document {
  reportId: Schema.Types.ObjectId;
  patientId: Schema.Types.ObjectId;
  sentBy: Schema.Types.ObjectId;
  channel: 'IN_APP' | 'EMAIL' | 'SMS' | 'WEB_PUSH';
  sentAt: Date;
  deliveryStatus: 'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED' | 'OPENED';
  openedAt?: Date;
  failureReason?: string;
  createdAt: Date;
}

const reportDeliveryLogSchema = new Schema<IReportDeliveryLog>(
  {
    reportId: { type: Schema.Types.ObjectId, ref: 'PathologyReport', required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    sentBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    channel: { type: String, enum: ['IN_APP', 'EMAIL', 'SMS', 'WEB_PUSH'], required: true },
    sentAt: { type: Date, default: Date.now },
    deliveryStatus: {
      type: String,
      enum: ['PENDING', 'SENT', 'DELIVERED', 'FAILED', 'OPENED'],
      default: 'PENDING',
      index: true
    },
    openedAt: { type: Date },
    failureReason: { type: String }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ReportDeliveryLog = model<IReportDeliveryLog>('ReportDeliveryLog', reportDeliveryLogSchema);
