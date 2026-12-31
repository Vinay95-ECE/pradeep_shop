import Redis from 'ioredis';
import { env } from './env.config';
import logger from './logger';

export const redisClient = new Redis(env.REDIS_URL, {
  // Disable aggressive retries and offline queue so the app can start without a running Redis instance.
  maxRetriesPerRequest: null,
  enableOfflineQueue: false,
  tls: env.REDIS_URL.startsWith('rediss://') ? {} : undefined,
  // Optional simple reconnection back‑off (in ms)
  retryStrategy(times) {
    return Math.min(times * 100, 5000);
  },
  lazyConnect: true
});

redisClient.on('connect', () => logger.info('Redis connected successfully'));
redisClient.on('error', (err) => logger.warn('Redis Connection Warning:', err.message));

export const initRedis = async (): Promise<void> => {
  try {
    await redisClient.connect();
  } catch (err: any) {
    logger.warn('Failed to connect to Redis. Running in degraded state if Redis is offline.', err.message);
  }
};
