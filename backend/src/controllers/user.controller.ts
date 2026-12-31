import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { sendSuccess } from '../utils/response.util';

export class UserController {
  getUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const search = req.query.search as string;
      const role = req.query.role as string;
      const status = req.query.status as string;

      const result = await userService.getUsers({ page, limit, search, role, status });
      return sendSuccess(res, result.users, 'Users fetched', 200, result.pagination);
    } catch (error) {
      next(error);
    }
  };

  createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await userService.createUser(req.body);
      return sendSuccess(res, user, 'User created successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  updateRole = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.params.userId as string;
      const { role } = req.body;
      const user = await userService.updateUserRole(userId, role);
      return sendSuccess(res, user, 'User role updated');
    } catch (error) {
      next(error);
    }
  };

  toggleStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.params.userId as string;
      const { status } = req.body;
      const user = await userService.toggleUserStatus(userId, status);
      return sendSuccess(res, user, `User status set to ${status}`);
    } catch (error) {
      next(error);
    }
  };

  getSessions = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.params.userId as string;
      const sessions = await userService.getUserSessions(userId);
      return sendSuccess(res, sessions, 'Active user sessions fetched');
    } catch (error) {
      next(error);
    }
  };
}

export const userController = new UserController();
