import jwt from 'jsonwebtoken';
import {
  hashPassword,
  comparePassword,
  validatePasswordStrength,
} from '../../src/utils/password.util';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
} from '../../src/utils/jwt.util';
import { requireRole, requirePermission } from '../../src/middleware/rbac.middleware';
import { Role } from '../../src/types/roles';
import { ForbiddenError } from '../../src/errors/AppError';

describe('Password & JWT Security Unit Tests', () => {
  test('hashes password with bcrypt and verifies match', async () => {
    const raw = 'StrongPass@2026';
    const hashed = await hashPassword(raw);
    expect(hashed).not.toBe(raw);
    expect(await comparePassword(raw, hashed)).toBe(true);
    expect(await comparePassword('WrongPass@2026', hashed)).toBe(false);
  });

  test('validates password strength rules', () => {
    expect(validatePasswordStrength('short').valid).toBe(false);
    expect(validatePasswordStrength('lowercase123!').valid).toBe(false);
    expect(validatePasswordStrength('UPPERCASE123!').valid).toBe(false);
    expect(validatePasswordStrength('NoNumberPass!').valid).toBe(false);
    expect(validatePasswordStrength('NoSpecial123').valid).toBe(false);
    expect(validatePasswordStrength('ValidPass@123').valid).toBe(true);
  });

  test('generates and verifies access & refresh tokens', () => {
    const payload = {
      userId: 'user-123',
      role: Role.PATIENT,
      sessionId: 'sess-1',
      familyId: 'fam-1',
    };
    const access = generateAccessToken(payload);
    const refresh = generateRefreshToken(payload);

    const decodedAccess = verifyAccessToken(access);
    const decodedRefresh = verifyRefreshToken(refresh);

    expect(decodedAccess.userId).toBe('user-123');
    expect(decodedRefresh.familyId).toBe('fam-1');
  });

  test('rejects invalid and expired JWTs', () => {
    expect(() => verifyAccessToken('invalid.jwt.token')).toThrow();
    const expired = jwt.sign(
      { userId: 'u1', role: Role.PATIENT, sessionId: 's1', familyId: 'f1' },
      process.env.JWT_ACCESS_SECRET || 'fallback',
      { expiresIn: -10 }
    );
    expect(() => verifyAccessToken(expired)).toThrow();
  });

  test('hashes refresh tokens deterministically with SHA-256', () => {
    const t = 'raw-refresh-token';
    const h1 = hashToken(t);
    const h2 = hashToken(t);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(t);
    expect(h1).toHaveLength(64);
  });
});

describe('RBAC & Privilege Escalation Prevention', () => {
  const createRes = () => ({} as any);

  test('blocks PATIENT from ADMIN-only routes', () => {
    const req: any = { user: { userId: '1', role: Role.PATIENT } };
    const next = jest.fn();
    requireRole(Role.ADMIN, Role.SUPER_ADMIN)(req, createRes(), next);
    expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  test('allows SUPER_ADMIN and ADMIN on admin routes', () => {
    const req: any = { user: { userId: '1', role: Role.ADMIN } };
    const next = jest.fn();
    requireRole(Role.ADMIN, Role.SUPER_ADMIN)(req, createRes(), next);
    expect(next).toHaveBeenCalledWith();
  });

  test('enforces granular permissions and blocks missing permissions', () => {
    const req: any = { user: { userId: '2', role: Role.PHARMACIST } };
    const nextAllowed = jest.fn();
    requirePermission('medicines.create')(req, createRes(), nextAllowed);
    expect(nextAllowed).toHaveBeenCalledWith();

    const nextDenied = jest.fn();
    requirePermission('users.delete')(req, createRes(), nextDenied);
    expect(nextDenied).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });
});
