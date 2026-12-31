import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.config';
import { connectDB } from './config/db.config';
import { initRedis } from './config/redis.config';
import logger from './config/logger';
import { requestLogger } from './middleware/requestLogger.middleware';
import { errorHandler } from './middleware/errorHandler.middleware';
import apiRoutes from './routes';
import healthRoutes from './routes/health.routes';
import { initSocketIO } from './sockets/socket.server';
import { User } from './models/User.model';
import { Patient } from './models/Patient.model';
import { Category } from './models/Category.model';
import { Role } from './types/roles';
import { hashPassword } from './utils/password.util';
import { startWorkers } from './workers/worker';
import securityHeaders from './middleware/securityHeaders.middleware';
import { apiLimiter as rateLimiter } from './middleware/rateLimiter.middleware';
import { metricsMiddleware, serveMetrics } from './utils/metrics';
const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

// Security & Middleware
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean),
    credentials: true
  })
);
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cookieParser());
app.use(requestLogger);
// Day 3 security hardening
app.use(securityHeaders);
app.use(rateLimiter);

// Health Routes
app.use('/', healthRoutes);

// API v1 Routes
app.use('/api/v1', apiRoutes);

// Metrics endpoint (Prometheus)
app.get('/metrics', serveMetrics);

// Centralized Error Handling
app.get('/', (req, res) => {
  res.send('✅ PK Pathology Backend is running on port 5001');
});
app.use(errorHandler);

// Seed Initial Admin User if missing
const seedInitialAdmin = async () => {
  try {
    const adminEmail = env.ADMIN_EMAIL.toLowerCase();
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const password = env.ADMIN_INITIAL_PASSWORD || 'AdminSecurePassword123!';
      const passwordHash = await hashPassword(password);

      const adminUser = await User.create({
        email: adminEmail,
        passwordHash,
        firstName: 'Pradeep',
        lastName: 'Kumar',
        role: Role.SUPER_ADMIN,
        status: 'ACTIVE',
        requiresPasswordChange: true
      });

      // Create Admin Patient profile as fallback
      const patient = await Patient.create({
        patientId: 'PK-PAT-1000',
        userId: adminUser._id,
        firstName: 'Pradeep',
        lastName: 'Kumar',
        phone: '+919876543210',
        email: adminEmail,
        gender: 'MALE',
        status: 'ACTIVE'
      });

      adminUser.patientId = patient._id as any;
      await adminUser.save();

      logger.info(`Initial Super Admin seeded successfully: ${adminEmail}`);
    }
  } catch (error) {
    logger.error('Error seeding initial admin user:', error);
  }
};

const seedDefaultCategories = async () => {
  try {
    const count = await Category.countDocuments();
    if (count > 0) return;

    const defaults = [
      { name: 'Hematology', slug: 'hematology', type: 'PATHOLOGY', displayOrder: 1 },
      { name: 'Biochemistry', slug: 'biochemistry', type: 'PATHOLOGY', displayOrder: 2 },
      { name: 'Thyroid & Hormones', slug: 'thyroid-hormones', type: 'PATHOLOGY', displayOrder: 3 },
      { name: 'Diabetes Care', slug: 'diabetes-care-pathology', type: 'PATHOLOGY', displayOrder: 4 },
      { name: 'Liver & Kidney Function', slug: 'liver-kidney-function', type: 'PATHOLOGY', displayOrder: 5 },
      { name: 'Full Body Packages', slug: 'full-body-packages', type: 'PATHOLOGY', displayOrder: 6 },
      { name: 'Prescription Medicines', slug: 'prescription-medicines', type: 'PHARMACY', displayOrder: 1 },
      { name: 'OTC & Wellness', slug: 'otc-wellness', type: 'PHARMACY', displayOrder: 2 },
      { name: 'Diabetic Care', slug: 'diabetic-care-pharmacy', type: 'PHARMACY', displayOrder: 3 },
      { name: 'Cardiac Care', slug: 'cardiac-care', type: 'PHARMACY', displayOrder: 4 },
      { name: 'Vitamins & Supplements', slug: 'vitamins-supplements', type: 'PHARMACY', displayOrder: 5 },
      { name: 'First Aid & Surgical', slug: 'first-aid-surgical', type: 'PHARMACY', displayOrder: 6 },
    ];
    await Category.insertMany(defaults);
    logger.info('Default pharmacy and pathology categories seeded');
  } catch (error) {
    logger.error('Error seeding default categories:', error);
  }
};

// Start Server
const startServer = async () => {
  await connectDB();
  await initRedis();
  await seedInitialAdmin();
  await seedDefaultCategories();

  initSocketIO(server);
  startWorkers();

  const PORT = parseInt(env.PORT, 10) || 5000;
  server.listen(PORT, () => {
    logger.info(`🚀 PK Pathology & Pharmacy API running on port ${PORT} [${env.NODE_ENV}]`);
  });
};

// Graceful Shutdown
const shutdown = () => {
  logger.info('Shutting down API server gracefully...');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

startServer();
