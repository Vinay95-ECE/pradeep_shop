import { Schema, model, Document } from 'mongoose';

export interface IOffer extends Document {
  title: string;
  description?: string;
  bannerUrl?: string;
  popupImageUrl?: string;
  couponCode?: string;
  discountType: 'PERCENTAGE' | 'FLAT';
  discountValue: number;
  minimumOrderValue?: number;
  maximumDiscount?: number;
  applicableProducts?: Schema.Types.ObjectId[];
  applicableCategories?: Schema.Types.ObjectId[];
  userEligibility: 'ALL' | 'NEW_USER' | 'FIRST_ORDER';
  startDate: Date;
  endDate: Date;
  usageLimit?: number;
  perUserLimit?: number;
  currentUsageCount: number;
  status: 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'PAUSED' | 'EXPIRED' | 'CANCELLED';
  createdAt: Date;
  updatedAt: Date;
}

const offerSchema = new Schema<IOffer>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    bannerUrl: { type: String },
    popupImageUrl: { type: String },
    couponCode: { type: String, uppercase: true, index: true },
    discountType: { type: String, enum: ['PERCENTAGE', 'FLAT'], required: true },
    discountValue: { type: Number, required: true },
    minimumOrderValue: { type: Number, default: 0 },
    maximumDiscount: { type: Number },
    applicableProducts: [{ type: Schema.Types.ObjectId, ref: 'Medicine' }],
    applicableCategories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    userEligibility: { type: String, enum: ['ALL', 'NEW_USER', 'FIRST_ORDER'], default: 'ALL' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true, index: true },
    usageLimit: { type: Number },
    perUserLimit: { type: Number, default: 1 },
    currentUsageCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['DRAFT', 'SCHEDULED', 'ACTIVE', 'PAUSED', 'EXPIRED', 'CANCELLED'],
      default: 'DRAFT',
      index: true
    }
  },
  { timestamps: true }
);

export const Offer = model<IOffer>('Offer', offerSchema);
