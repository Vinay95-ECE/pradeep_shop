import { Request, Response, NextFunction } from 'express';
import client, { Registry, collectDefaultMetrics } from '@prometheus-io/client';

// Create a Registry which registers the metrics
const register = new Registry();
// Add default metrics (process, nodejs, etc.)
collectDefaultMetrics({ register });

// Example custom metric: HTTP request duration histogram
const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.3, 0.5, 1, 2.5, 5]
});
register.registerMetric(httpRequestDurationMicroseconds);

// Middleware to start timer and record duration on response finish
export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const end = httpRequestDurationMicroseconds.startTimer();
  res.on('finish', () => {
    end({ method: req.method, route: req.route?.path || req.path, code: res.statusCode });
  });
  next();
};

// Endpoint handler to expose metrics (used in server.ts)
export const serveMetrics = async (req: Request, res: Response) => {
  try {
    res.set('Content-Type', register.contentType);
    const metrics = await register.metrics();
    res.end(metrics);
  } catch (ex) {
    res.status(500).end(ex?.toString());
  }
};
