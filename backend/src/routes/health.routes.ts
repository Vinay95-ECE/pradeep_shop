import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { redisClient } from '../config/redis.config';

const router = Router();

router.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    nodeVersion: process.version
  });
});

router.get('/ready', async (req: Request, res: Response) => {
  let mongoStatus = 'DOWN';
  let redisStatus = 'DOWN';

  if (mongoose.connection.readyState === 1) {
    mongoStatus = 'UP';
  }

  try {
    const ping = await redisClient.ping();
    if (ping === 'PONG') redisStatus = 'UP';
  } catch (err) {
    redisStatus = 'DEGRADED';
  }

  const isReady = mongoStatus === 'UP';

  res.status(isReady ? 200 : 503).json({
    status: isReady ? 'READY' : 'NOT_READY',
    checks: {
      mongoDB: mongoStatus,
      redis: redisStatus
    },
    timestamp: new Date().toISOString()
  });
});

export default router;
