import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import logger from '../config/logger';

export interface RequestWithId extends Request {
  requestId?: string;
}

export const requestLogger = (req: RequestWithId, res: Response, next: NextFunction) => {
  req.requestId = crypto.randomUUID();
  res.setHeader('X-Request-ID', req.requestId);

  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`HTTP ${req.method} ${req.originalUrl}`, {
      requestId: req.requestId,
      statusCode: res.statusCode,
      durationMs: duration,
      ip: req.ip
    });
  });

  next();
};
