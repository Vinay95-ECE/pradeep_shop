import { Schema, model, Document } from 'mongoose';

export interface IPopup extends Document {
  title: string;
  description?: string;
  imageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  startDate: Date;
  endDate: Date;
  displayFrequency: 'ONCE_PER_USER' | 'ONCE_PER_SESSION' | 'ONCE_PER_DAY' | 'EVERY_VISIT';
  status: 'ACTIVE' | 'INACTIVE';
  impressions: number;
  clicks: number;
  dismissals: number;
  createdAt: Date;
}

const popupSchema = new Schema<IPopup>(
  {
    title: { type: String, required: true },
    description: { type: String },
    imageUrl: { type: String },
    ctaText: { type: String, default: 'Claim Offer' },
    ctaUrl: { type: String, default: '/offers' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true, index: true },
    displayFrequency: {
      type: String,
      enum: ['ONCE_PER_USER', 'ONCE_PER_SESSION', 'ONCE_PER_DAY', 'EVERY_VISIT'],
      default: 'ONCE_PER_USER'
    },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', index: true },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    dismissals: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const Popup = model<IPopup>('Popup', popupSchema);
