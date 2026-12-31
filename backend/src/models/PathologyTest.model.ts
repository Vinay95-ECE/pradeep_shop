import { Schema, model, Document } from 'mongoose';

export interface ITestParameter {
  name: string;
  unit: string;
  referenceRange: string;
  defaultValue?: string;
}

export interface IPathologyTest extends Document {
  testId: string;
  testName: string;
  category: Schema.Types.ObjectId;
  description?: string;
  sampleType: string;
  preparationInstructions?: string;
  price: number;
  discountedPrice?: number;
  turnaroundTime: string;
  parameters: ITestParameter[];
  status: 'ACTIVE' | 'INACTIVE';
  images: Array<{ publicId: string; secureUrl: string }>;
  createdAt: Date;
  updatedAt: Date;
}

const pathologyTestSchema = new Schema<IPathologyTest>(
  {
    testId: { type: String, required: true, unique: true, index: true },
    testName: { type: String, required: true, index: true, trim: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    description: { type: String },
    sampleType: { type: String, required: true, default: 'Blood' },
    preparationInstructions: { type: String, default: 'Fasting 8-10 hours recommended' },
    price: { type: Number, required: true },
    discountedPrice: { type: Number },
    turnaroundTime: { type: String, default: '24 Hours' },
    parameters: [
      {
        name: String,
        unit: String,
        referenceRange: String,
        defaultValue: String
      }
    ],
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', index: true },
    images: [{ publicId: String, secureUrl: String }]
  },
  { timestamps: true }
);

export const PathologyTest = model<IPathologyTest>('PathologyTest', pathologyTestSchema);
