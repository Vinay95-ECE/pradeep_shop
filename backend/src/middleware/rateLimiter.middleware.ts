import rateLimit, { MemoryStore } from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { redisClient } from '../config/redis.config';
import { TooManyRequestsError } from '../errors/AppError';

/**
 * Create a rate limiter that uses Redis if a connection is available,
 * otherwise falls back to the in‑memory store provided by express-rate-limit.
 */
export const createRateLimiter = (maxRequests: number = 100, windowMs: number = 15 * 60 * 1000) => {
  const useRedis = redisClient.status === 'ready';
  return rateLimit({
    windowMs,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: true,
    ...(useRedis
      ? {
          store: new RedisStore({
            // @ts-ignore – redisClient.call works for both ioredis and node-redis typings
            sendCommand: (...args: string[]) => redisClient.call(...args),
          }),
        }
      : {}),
    handler: (req, res, next) => {
      next(new TooManyRequestsError('Rate limit exceeded. Please try again later.'));
    },
  });
};

const isDev = process.env.NODE_ENV !== 'production';

export const apiLimiter = createRateLimiter(isDev ? 1000 : 200, 15 * 60 * 1000);
export const authLimiter = createRateLimiter(isDev ? 100 : 20, 15 * 60 * 1000);
