import { Schema, model, Document } from 'mongoose';
import { Role } from '../types/roles';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE' | 'DEACTIVATED';
  isEmailVerified: boolean;
  requiresPasswordChange: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  recoveryCodeHashes?: string[];
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
  failedLoginAttempts: number;
  lockUntil?: Date;
  lastLoginAt?: Date;
  patientId?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, index: true },
    role: { type: String, enum: Object.values(Role), default: Role.PATIENT, index: true },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE', 'DEACTIVATED'], default: 'ACTIVE' },
    isEmailVerified: { type: Boolean, default: true },
    requiresPasswordChange: { type: Boolean, default: false },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    recoveryCodeHashes: { type: [String], select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    lastLoginAt: { type: Date },
    patientId: { type: Schema.Types.ObjectId, ref: 'Patient' }
  },
  { timestamps: true }
);

export const User = model<IUser>('User', userSchema);
