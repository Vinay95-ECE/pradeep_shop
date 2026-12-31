import {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
} from '../../src/errors/AppError';
import { errorHandler } from '../../src/middleware/errorHandler.middleware';

describe('Custom Errors & Centralized Error Handler', () => {
  test('error classes set expected status codes and error codes', () => {
    expect(new BadRequestError('bad').statusCode).toBe(400);
    expect(new UnauthorizedError('unauth').statusCode).toBe(401);
    expect(new ForbiddenError('forbidden').statusCode).toBe(403);
    expect(new NotFoundError('missing').statusCode).toBe(404);
    expect(new ConflictError('dup').statusCode).toBe(409);
    expect(new ValidationError('invalid', [{ field: 'email' }]).statusCode).toBe(422);
    expect(new AppError('custom', 418, 'TEAPOT').errorCode).toBe('TEAPOT');
  });

  test('centralized error handler formats AppError cleanly without leaking stack in production', () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const req: any = {
      originalUrl: '/api/v1/orders',
      method: 'POST',
      ip: '127.0.0.1',
    };
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res: any = { status };
    const next = jest.fn();

    errorHandler(new ForbiddenError('Access denied'), req, res, next);

    expect(status).toHaveBeenCalledWith(403);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: 'FORBIDDEN',
          message: 'Access denied',
        }),
      })
    );
    const payload = json.mock.calls[0][0];
    expect(payload.stack).toBeUndefined();

    process.env.NODE_ENV = prevEnv;
  });
});
