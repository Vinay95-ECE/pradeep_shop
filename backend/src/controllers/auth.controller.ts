import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { sendSuccess } from '../utils/response.util';
import { env } from '../config/env.config';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class AuthController {
  private getCookieOptions() {
    const isProd = env.NODE_ENV === 'production';
    const useSecure = env.COOKIE_SECURE || isProd;
    return {
      httpOnly: true,
      secure: useSecure,
      sameSite: (useSecure ? 'none' : 'lax') as 'none' | 'lax',
    };
  }

  private setTokenCookies(res: Response, accessToken: string, refreshToken: string) {
    const baseOpts = this.getCookieOptions();
    res.cookie('accessToken', accessToken, {
      ...baseOpts,
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
    res.cookie('refreshToken', refreshToken, {
      ...baseOpts,
      maxAge: 15 * 24 * 60 * 60 * 1000 // 15 days
    });
  }

  private clearTokenCookies(res: Response) {
    const baseOpts = this.getCookieOptions();
    res.clearCookie('accessToken', baseOpts);
    res.clearCookie('refreshToken', baseOpts);
  }

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, firstName, lastName, phone } = req.body;
      const result = await authService.register({ email, password, firstName, lastName, phone });
      return sendSuccess(res, result, 'Registration successful', 201);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const meta = { userAgent: req.headers['user-agent'], ipAddress: req.ip };
      const result = await authService.login(email, password, meta);

      this.setTokenCookies(res, result.accessToken, result.refreshToken);

      return sendSuccess(res, {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
      }, 'Login successful');
    } catch (error) {
      next(error);
    }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
      const meta = { userAgent: req.headers['user-agent'], ipAddress: req.ip };
      const tokens = await authService.refreshTokenRotation(refreshToken, meta);

      this.setTokenCookies(res, tokens.accessToken, tokens.refreshToken);

      return sendSuccess(res, tokens, 'Token refreshed successfully');
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies.refreshToken || req.body.refreshToken;
      await authService.logout(refreshToken);
      this.clearTokenCookies(res);
      return sendSuccess(res, null, 'Logged out successfully');
    } catch (error) {
      next(error);
    }
  };

  logoutAll = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (req.user) {
        await authService.logoutAllDevices(req.user.userId);
      }
      this.clearTokenCookies(res);
      return sendSuccess(res, null, 'Logged out from all devices successfully');
    } catch (error) {
      next(error);
    }
  };

  me = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      return sendSuccess(res, { user: req.user }, 'User profile retrieved');
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await authService.changePassword(req.user!.userId, currentPassword, newPassword);
      return sendSuccess(res, result, 'Password changed successfully');
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email } = req.body;
      await authService.forgotPassword(email);
      return sendSuccess(
        res,
        { sent: true },
        'If an account exists for this email, password reset instructions have been sent.'
      );
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token, newPassword } = req.body;
      const result = await authService.resetPassword(token, newPassword);
      return sendSuccess(res, result, 'Password reset successful');
    } catch (error) {
      next(error);
    }
  };

  getSessions = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const sessions = await authService.getActiveSessions(req.user!.userId);
      return sendSuccess(res, sessions, 'Active sessions retrieved');
    } catch (error) {
      next(error);
    }
  };

  revokeSession = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await authService.revokeSession(req.user!.userId, String(req.params.sessionId));
      return sendSuccess(res, null, 'Session revoked successfully');
    } catch (error) {
      next(error);
    }
  };

  setup2FA = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = await authService.setup2FA(req.user!.userId);
      return sendSuccess(res, result, '2FA setup initiated');
    } catch (error) {
      next(error);
    }
  };

  verify2FA = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { code } = req.body;
      const result = await authService.verifyAndEnable2FA(req.user!.userId, code);
      return sendSuccess(res, result, '2FA enabled successfully');
    } catch (error) {
      next(error);
    }
  };

  disable2FA = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { password } = req.body;
      const result = await authService.disable2FA(req.user!.userId, password);
      return sendSuccess(res, result, '2FA disabled successfully');
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
