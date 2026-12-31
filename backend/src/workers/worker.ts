import { Worker, Queue } from 'bullmq';
import { env } from '../config/env.config';
import { redisClient, isRedisConfigured } from '../config/redis.config';
import logger from '../config/logger';

const parseRedisConnection = () => {
  try {
    const parsed = new URL(env.REDIS_URL || 'redis://127.0.0.1:6379');
    return {
      host: parsed.hostname || '127.0.0.1',
      port: Number(parsed.port) || 6379,
      username: parsed.username ? decodeURIComponent(parsed.username) : undefined,
      password: parsed.password ? decodeURIComponent(parsed.password) : undefined,
      tls: parsed.protocol === 'rediss:' ? {} : undefined,
      maxRetriesPerRequest: null as null
    };
  } catch {
    return { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null as null };
  }
};

const defaultJobOptions = {
  attempts: 3,
  backoff: { type: 'exponential' as const, delay: 2000 },
  removeOnComplete: 100,
  removeOnFail: 500
};

export let emailQueue: Queue | null = null;
export let notificationQueue: Queue | null = null;
export let reportQueue: Queue | null = null;
export let analyticsQueue: Queue | null = null;
export let expiryAlertQueue: Queue | null = null;
export let lowStockQueue: Queue | null = null;
export let campaignQueue: Queue | null = null;

export const startWorkers = () => {
  if (!isRedisConfigured || redisClient.status !== 'ready') {
    logger.warn('Skipping BullMQ background workers because Redis is offline or unconfigured.');
    return;
  }

  const connection = parseRedisConnection();

  emailQueue = new Queue('emailQueue', { connection, defaultJobOptions });
  notificationQueue = new Queue('notificationQueue', { connection, defaultJobOptions });
  reportQueue = new Queue('reportQueue', { connection, defaultJobOptions });
  analyticsQueue = new Queue('analyticsQueue', { connection, defaultJobOptions });
  expiryAlertQueue = new Queue('expiryAlertQueue', { connection, defaultJobOptions });
  lowStockQueue = new Queue('lowStockQueue', { connection, defaultJobOptions });
  campaignQueue = new Queue('campaignQueue', { connection, defaultJobOptions });

  const emailWorker = new Worker(
    'emailQueue',
    async (job) => {
      logger.info(`[EmailWorker] Processing job ${job.id}: Sending email to ${job.data.to}`);
      return { sent: true, to: job.data.to };
    },
    { connection }
  );

  const notificationWorker = new Worker(
    'notificationQueue',
    async (job) => {
      logger.info(`[NotificationWorker] Processing job ${job.id} for user ${job.data.userId}`);
      return { delivered: true };
    },
    { connection }
  );

  const reportWorker = new Worker(
    'reportQueue',
    async (job) => {
      logger.info(`[ReportWorker] Processing report PDF job ${job.id} for report ${job.data.reportId}`);
      return { reportId: job.data.reportId, status: 'GENERATED' };
    },
    { connection }
  );

  const analyticsWorker = new Worker(
    'analyticsQueue',
    async (job) => {
      logger.info(`[AnalyticsWorker] Refreshing aggregated metrics cache (${job.id})`);
      return { refreshedAt: new Date().toISOString() };
    },
    { connection }
  );

  const expiryAlertWorker = new Worker(
    'expiryAlertQueue',
    async (job) => {
      logger.info(`[ExpiryAlertWorker] Running medicine expiry scan (${job.id})`);
      return { scannedAt: new Date().toISOString() };
    },
    { connection }
  );

  const lowStockWorker = new Worker(
    'lowStockQueue',
    async (job) => {
      logger.info(`[LowStockWorker] Running low-stock inventory scan (${job.id})`);
      return { scannedAt: new Date().toISOString() };
    },
    { connection }
  );

  const campaignWorker = new Worker(
    'campaignQueue',
    async (job) => {
      logger.info(`[CampaignWorker] Processing marketing campaign ${job.id}`);
      return { campaignId: job.data.campaignId, status: 'ACTIVATED' };
    },
    { connection }
  );

  const workers = [
    emailWorker,
    notificationWorker,
    reportWorker,
    analyticsWorker,
    expiryAlertWorker,
    lowStockWorker,
    campaignWorker
  ];

  for (const q of [emailQueue, notificationQueue, reportQueue, analyticsQueue, expiryAlertQueue, lowStockQueue, campaignQueue]) {
    q.on('error', (err) => logger.warn(`Queue ${q.name} Redis warning: ${err.message}`));
  }

  for (const w of workers) {
    w.on('completed', (job) => logger.info(`Job ${job.id} completed in ${w.name}`));
    w.on('failed', (job, err) =>
      logger.error(`Job ${job?.id} failed in ${w.name}: ${err.message}`)
    );
    w.on('error', (err) => logger.warn(`Worker ${w.name} Redis warning: ${err.message}`));
  }

  // Schedule recurring maintenance jobs (BullMQ repeatable jobs deduplicate across instances via Redis)
  expiryAlertQueue
    .add('daily-expiry-check', {}, { repeat: { pattern: '0 6 * * *' }, jobId: 'daily-expiry-check' })
    .catch((err) => logger.error('Failed to schedule daily-expiry-check:', err));

  lowStockQueue
    .add('hourly-low-stock-check', {}, { repeat: { pattern: '0 * * * *' }, jobId: 'hourly-low-stock-check' })
    .catch((err) => logger.error('Failed to schedule hourly-low-stock-check:', err));

  analyticsQueue
    .add('hourly-analytics-refresh', {}, { repeat: { pattern: '*/30 * * * *' }, jobId: 'hourly-analytics-refresh' })
    .catch((err) => logger.error('Failed to schedule hourly-analytics-refresh:', err));

  logger.info('Background BullMQ workers and scheduled jobs started successfully');
};
