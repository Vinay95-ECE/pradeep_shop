import { Schema, model, Document } from 'mongoose';

export interface IPatient extends Document {
  patientId: string;
  userId: Schema.Types.ObjectId;
  firstName: string;
  lastName: string;
  dateOfBirth?: Date;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  phone: string;
  email: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
  };
  bloodGroup?: string;
  allergies?: string[];
  medicalNotes?: string;
  profilePictureUrl?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: Date;
  updatedAt: Date;
}

const patientSchema = new Schema<IPatient>(
  {
    patientId: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER'], default: 'MALE' },
    phone: { type: String, required: true, index: true },
    email: { type: String, required: true, lowercase: true, index: true },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String
    },
    bloodGroup: { type: String, default: 'A+' },
    allergies: [{ type: String }],
    medicalNotes: { type: String },
    profilePictureUrl: { type: String },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' }
  },
  { timestamps: true }
);

export const Patient = model<IPatient>('Patient', patientSchema);
