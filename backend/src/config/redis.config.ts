import Redis from 'ioredis';
import { env } from './env.config';
import logger from './logger';

const isLocalhostUrl = (url: string) =>
  !url || url.includes('127.0.0.1') || url.includes('localhost');

export const isRedisConfigured = !(env.NODE_ENV === 'production' && isLocalhostUrl(env.REDIS_URL));

export const redisClient = new Redis(env.REDIS_URL, {
  // Disable aggressive retries and offline queue so the app can start without a running Redis instance.
  maxRetriesPerRequest: null,
  enableOfflineQueue: false,
  tls: env.REDIS_URL.startsWith('rediss://') ? {} : undefined,
  retryStrategy(times) {
    if (!isRedisConfigured || times > 5) return null;
    return Math.min(times * 500, 5000);
  },
  lazyConnect: true
});

redisClient.on('connect', () => logger.info('Redis connected successfully'));
redisClient.on('error', (err) => {
  if (isRedisConfigured) {
    logger.warn('Redis Connection Warning:', err.message);
  }
});

export const initRedis = async (): Promise<void> => {
  if (!isRedisConfigured) {
    logger.warn('REDIS_URL not configured for production; running without Redis cache/queues.');
    return;
  }
  try {
    await redisClient.connect();
  } catch (err: any) {
    logger.warn('Failed to connect to Redis. Running in degraded state if Redis is offline.', err.message);
  }
};
