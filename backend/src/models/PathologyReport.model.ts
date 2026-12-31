import { Schema, model, Document } from 'mongoose';

export interface IReportResultParameter {
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  isAbnormal: boolean;
}

export interface IPathologyReport extends Document {
  reportId: string;
  patientId: Schema.Types.ObjectId;
  bookingId?: Schema.Types.ObjectId;
  testId?: Schema.Types.ObjectId;
  testName?: string;
  categoryName?: string;
  ageGender?: string;
  referredBy?: string;
  parameters: IReportResultParameter[];
  remarks?: string;
  pathologistId?: Schema.Types.ObjectId;
  reportDate: Date;
  verificationStatus: 'DRAFT' | 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  releaseStatus: 'UNRELEASED' | 'RELEASED';
  storageKey?: string;
  verifiedAt?: Date;
  releasedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const pathologyReportSchema = new Schema<IPathologyReport>(
  {
    reportId: { type: String, required: true, unique: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'PathologyBooking', index: true },
    testId: { type: Schema.Types.ObjectId, ref: 'PathologyTest', index: true },
    testName: { type: String, trim: true },
    categoryName: { type: String, trim: true },
    ageGender: { type: String, trim: true },
    referredBy: { type: String, trim: true },
    parameters: [
      {
        name: String,
        value: String,
        unit: String,
        referenceRange: String,
        isAbnormal: { type: Boolean, default: false }
      }
    ],
    remarks: { type: String },
    pathologistId: { type: Schema.Types.ObjectId, ref: 'User' },
    reportDate: { type: Date, default: Date.now },
    verificationStatus: {
      type: String,
      enum: ['DRAFT', 'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED'],
      default: 'DRAFT',
      index: true
    },
    releaseStatus: {
      type: String,
      enum: ['UNRELEASED', 'RELEASED'],
      default: 'UNRELEASED',
      index: true
    },
    storageKey: { type: String },
    verifiedAt: { type: Date },
    releasedAt: { type: Date }
  },
  { timestamps: true }
);

export const PathologyReport = model<IPathologyReport>('PathologyReport', pathologyReportSchema);
