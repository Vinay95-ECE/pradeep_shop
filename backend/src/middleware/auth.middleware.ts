import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, TokenPayload } from '../utils/jwt.util';
import { UnauthorizedError } from '../errors/AppError';
import { User } from '../models/User.model';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
    sessionId: string;
    patientId?: string;
  };
}

export const authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    let token: string | undefined;

    if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new UnauthorizedError('Authentication token missing');
    }

    const decoded: TokenPayload = verifyAccessToken(token);

    const user = await User.findById(decoded.userId).select('email role status patientId');
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedError('User account inactive or non-existent');
    }

    req.user = {
      userId: decoded.userId,
      email: user.email,
      role: user.role,
      sessionId: decoded.sessionId,
      patientId: user.patientId ? user.patientId.toString() : undefined
    };

    next();
  } catch (error) {
    next(new UnauthorizedError('Invalid or expired authentication token'));
  }
};
