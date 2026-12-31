import crypto from 'crypto';
import { User, IUser } from '../models/User.model';
import { Session } from '../models/Session.model';
import { Patient } from '../models/Patient.model';
import { Role } from '../types/roles';
import {
  hashPassword,
  comparePassword,
  validatePasswordStrength
} from '../utils/password.util';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  hashToken
} from '../utils/jwt.util';
import {
  BadRequestError,
  UnauthorizedError,
  ConflictError
} from '../errors/AppError';
import { AuditLog } from '../models/AuditLog.model';

export class AuthService {
  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
  }) {
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      throw new ConflictError('User with this email already exists');
    }

    const passCheck = validatePasswordStrength(data.password);
    if (!passCheck.valid) {
      throw new BadRequestError(passCheck.reason || 'Weak password');
    }

    const passwordHash = await hashPassword(data.password);

    const user = await User.create({
      email: data.email.toLowerCase(),
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      role: Role.PATIENT,
      status: 'ACTIVE'
    });

    // Create associated Patient profile
    const count = await Patient.countDocuments();
    const patientId = `PK-PAT-${1000 + count + 1}`;
    const patient = await Patient.create({
      patientId,
      userId: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      email: user.email,
      gender: 'MALE',
      status: 'ACTIVE'
    });

    user.patientId = patient._id as any;
    await user.save();

    await AuditLog.create({
      userId: user._id,
      action: 'USER_REGISTER',
      entity: 'User',
      entityId: user._id.toString()
    });

    return {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        role: user.role,
        patientId: user.patientId
      },
      patient
    };
  }

  async login(
    email: string,
    pass: string,
    meta: { userAgent?: string; ipAddress?: string }
  ) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedError('Account is inactive or deactivated');
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      throw new UnauthorizedError(
        `Account locked until ${user.lockUntil.toISOString()}`
      );
    }

    const isMatch = await comparePassword(pass, user.passwordHash);
    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 mins lock
      }
      await user.save();

      await AuditLog.create({
        userId: user._id,
        action: 'FAILED_LOGIN',
        entity: 'User',
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent
      });

      throw new UnauthorizedError('Invalid credentials');
    }

    // Reset login failures
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    user.lastLoginAt = new Date();
    await user.save();

    // Create session & tokens
    const familyId = crypto.randomUUID();
    const sessionId = crypto.randomUUID();

    const payload = {
      userId: user._id.toString(),
      role: user.role,
      sessionId,
      familyId
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);
    const tokenHash = hashToken(refreshToken);

    const expiresAt = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000); // 15 days

    await Session.create({
      userId: user._id,
      familyId,
      tokenHash,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
      expiresAt
    });

    await AuditLog.create({
      userId: user._id,
      action: 'LOGIN_SUCCESS',
      entity: 'Session',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent
    });

    return {
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        requiresPasswordChange: user.requiresPasswordChange,
        patientId: user.patientId
      },
      accessToken,
      refreshToken
    };
  }

  async refreshTokenRotation(
    incomingRefreshToken: string,
    meta: { userAgent?: string; ipAddress?: string }
  ) {
    let decoded;
    try {
      decoded = verifyRefreshToken(incomingRefreshToken);
    } catch (err) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const incomingHash = hashToken(incomingRefreshToken);
    const session = await Session.findOne({ tokenHash: incomingHash });

    if (!session) {
      // Token reuse detection or unknown session -> Revoke token family for security!
      await Session.updateMany(
        { familyId: decoded.familyId },
        { revokedAt: new Date() }
      );
      await AuditLog.create({
        action: 'REFRESH_TOKEN_REUSE_DETECTED',
        entity: 'Session',
        newValue: { familyId: decoded.familyId },
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent
      });
      throw new UnauthorizedError(
        'Security Alert: Refresh token reuse detected. Family revoked.'
      );
    }

    if (session.revokedAt) {
      // Family reuse! Revoke all tokens in family
      await Session.updateMany(
        { familyId: session.familyId },
        { revokedAt: new Date() }
      );
      throw new UnauthorizedError('Token family has been revoked');
    }

    // Revoke old token & substitute new token
    session.revokedAt = new Date();

    const user = await User.findById(decoded.userId);
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedError('User inactive or not found');
    }

    const newSessionId = crypto.randomUUID();
    const payload = {
      userId: user._id.toString(),
      role: user.role,
      sessionId: newSessionId,
      familyId: session.familyId
    };

    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);
    const newHash = hashToken(newRefreshToken);

    session.replacedByTokenHash = newHash;
    await session.save();

    await Session.create({
      userId: user._id,
      familyId: session.familyId,
      tokenHash: newHash,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
      expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
    });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    };
  }

  async logout(refreshToken: string) {
    if (!refreshToken) return;
    const tokenHash = hashToken(refreshToken);
    await Session.updateOne({ tokenHash }, { revokedAt: new Date() });
  }

  async logoutAllDevices(userId: string) {
    await Session.updateMany({ userId }, { revokedAt: new Date() });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await User.findById(userId);
    if (!user) throw new UnauthorizedError('User not found');

    const isMatch = await comparePassword(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    const passCheck = validatePasswordStrength(newPassword);
    if (!passCheck.valid) {
      throw new BadRequestError(passCheck.reason || 'Weak password');
    }

    user.passwordHash = await hashPassword(newPassword);
    user.requiresPasswordChange = false;
    await user.save();

    await AuditLog.create({
      userId: user._id,
      action: 'PASSWORD_CHANGE',
      entity: 'User',
      entityId: user._id.toString()
    });

    return { message: 'Password updated successfully' };
  }

  async forgotPassword(email: string) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Do not reveal account existence
      return { sent: true };
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetTokenHash = hashToken(rawToken);
    user.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    await AuditLog.create({
      userId: user._id,
      action: 'FORGOT_PASSWORD_REQUEST',
      entity: 'User',
      entityId: user._id.toString()
    });

    return { sent: true, resetToken: rawToken };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = hashToken(token);
    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() }
    }).select('+passwordResetTokenHash +passwordResetExpiresAt');

    if (!user) {
      throw new BadRequestError('Invalid or expired password reset token');
    }

    const passCheck = validatePasswordStrength(newPassword);
    if (!passCheck.valid) {
      throw new BadRequestError(passCheck.reason || 'Weak password');
    }

    user.passwordHash = await hashPassword(newPassword);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    user.requiresPasswordChange = false;
    await user.save();

    // Revoke all active sessions on password reset
    await Session.updateMany({ userId: user._id }, { revokedAt: new Date() });

    await AuditLog.create({
      userId: user._id,
      action: 'PASSWORD_RESET',
      entity: 'User',
      entityId: user._id.toString()
    });

    return { message: 'Password reset successful' };
  }

  async getActiveSessions(userId: string) {
    return Session.find({
      userId,
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() }
    })
      .select('familyId userAgent ipAddress createdAt expiresAt')
      .sort({ createdAt: -1 })
      .lean();
  }

  async revokeSession(userId: string, sessionId: string) {
    await Session.updateOne(
      { _id: sessionId, userId },
      { revokedAt: new Date() }
    );
  }

  async setup2FA(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new UnauthorizedError('User not found');

    const secret = crypto.randomBytes(20).toString('hex');
    const recoveryCodes = Array.from({ length: 8 }, () =>
      crypto.randomBytes(4).toString('hex').toUpperCase()
    );

    user.twoFactorSecret = secret;
    user.recoveryCodeHashes = recoveryCodes.map((c) => hashToken(c));
    await user.save();

    return {
      secret,
      recoveryCodes,
      otpauthUrl: `otpauth://totp/PKPathology:${encodeURIComponent(user.email)}?secret=${secret}&issuer=PKPathology`
    };
  }

  private generateTotpCode(secret: string, windowOffset = 0): string {
    const step = Math.floor(Date.now() / 30000) + windowOffset;
    const buffer = Buffer.alloc(8);
    buffer.writeBigInt64BE(BigInt(step));
    const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'hex')).update(buffer).digest();
    const offset = hmac[hmac.length - 1] & 0xf;
    const code =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);
    return (code % 1000000).toString().padStart(6, '0');
  }

  async verifyAndEnable2FA(userId: string, code: string) {
    const user = await User.findById(userId).select('+twoFactorSecret');
    if (!user || !user.twoFactorSecret) {
      throw new BadRequestError('2FA setup has not been initiated');
    }

    const valid = [-1, 0, 1].some(
      (offset) => this.generateTotpCode(user.twoFactorSecret!, offset) === code
    );
    if (!valid) {
      throw new BadRequestError('Invalid 2FA verification code');
    }

    user.twoFactorEnabled = true;
    await user.save();

    await AuditLog.create({
      userId: user._id,
      action: '2FA_ENABLED',
      entity: 'User',
      entityId: user._id.toString()
    });

    return { twoFactorEnabled: true };
  }

  async disable2FA(userId: string, password: string) {
    const user = await User.findById(userId);
    if (!user) throw new UnauthorizedError('User not found');

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) throw new UnauthorizedError('Invalid password');

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    user.recoveryCodeHashes = undefined;
    await user.save();

    await AuditLog.create({
      userId: user._id,
      action: '2FA_DISABLED',
      entity: 'User',
      entityId: user._id.toString()
    });

    return { twoFactorEnabled: false };
  }
}

export const authService = new AuthService();
