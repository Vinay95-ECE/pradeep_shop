import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { sendError } from '../utils/response.util';
import logger from '../config/logger';
import { env } from '../config/env.config';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof AppError) {
    logger.warn(`Operational Error [${err.errorCode}]: ${err.message}`, {
      path: req.originalUrl,
      method: req.method,
      statusCode: err.statusCode
    });
    return sendError(res, err.statusCode, err.errorCode, err.message, err.details);
  }

  logger.error('Unhandled System Error:', err);

  const message = env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  return sendError(res, 500, 'INTERNAL_SERVER_ERROR', message);
};
