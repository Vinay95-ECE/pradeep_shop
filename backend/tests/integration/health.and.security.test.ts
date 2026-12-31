import express from 'express';
import request from 'supertest';
import healthRoutes from '../../src/routes/health.routes';
import { authenticate } from '../../src/middleware/auth.middleware';
import { requireRole } from '../../src/middleware/rbac.middleware';
import { errorHandler } from '../../src/middleware/errorHandler.middleware';
import { Role } from '../../src/types/roles';

describe('Health & API Security Integration Tests', () => {
  const app = express();
  app.use(express.json());
  app.use('/', healthRoutes);
  app.get('/api/v1/protected-admin', authenticate, requireRole(Role.ADMIN), (_req, res) => {
    res.json({ success: true });
  });
  app.use(errorHandler);

  test('GET /health returns 200 UP', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('UP');
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });

  test('protected endpoint rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/protected-admin');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  test('protected endpoint rejects malformed Bearer token with 401', async () => {
    const res = await request(app)
      .get('/api/v1/protected-admin')
      .set('Authorization', 'Bearer malformed.token.here');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
