import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { ForbiddenError } from '../errors/AppError';
import { Role, Permission, ROLE_PERMISSIONS } from '../types/roles';

export const requireRole = (...allowedRoles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role as Role)) {
      return next(new ForbiddenError('You do not have the required role to access this resource'));
    }
    next();
  };
};

export const requirePermission = (...permissions: Permission[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ForbiddenError('User context missing'));
    }

    const userRole = req.user.role as Role;
    const userPermissions = ROLE_PERMISSIONS[userRole] || [];

    const hasAll = permissions.every((p) => userPermissions.includes(p));
    if (!hasAll) {
      return next(new ForbiddenError(`Missing required permission: ${permissions.join(', ')}`));
    }

    next();
  };
};
