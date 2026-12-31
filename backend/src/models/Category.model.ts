import { Schema, model, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  slug: string;
  type: 'PHARMACY' | 'PATHOLOGY';
  description?: string;
  imageUrl?: string;
  displayOrder: number;
  status: 'ACTIVE' | 'INACTIVE';
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    type: { type: String, enum: ['PHARMACY', 'PATHOLOGY'], required: true, index: true },
    description: { type: String },
    imageUrl: { type: String },
    displayOrder: { type: Number, default: 0 },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
  },
  { timestamps: true }
);

export const Category = model<ICategory>('Category', categorySchema);
