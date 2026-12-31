import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { ForbiddenError } from '../errors/AppError';
import { Role } from '../types/roles';

export const verifyPatientOwnership = (patientIdParam: string = 'patientId') => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ForbiddenError('Authentication required'));
    }

    // Admin, Pharmacist, Pathologist have authorized access
    if ([Role.SUPER_ADMIN, Role.ADMIN, Role.PHARMACIST, Role.PATHOLOGIST, Role.STAFF].includes(req.user.role as Role)) {
      return next();
    }

    const requestedPatientId = req.params[patientIdParam] || req.body[patientIdParam] || req.query[patientIdParam];

    if (!requestedPatientId || req.user.patientId !== requestedPatientId.toString()) {
      return next(new ForbiddenError('IDOR Violation: Access denied to patient record'));
    }

    next();
  };
};
