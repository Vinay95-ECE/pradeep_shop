import { Response, NextFunction } from 'express';
import { notificationService } from '../services/notification.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class NotificationController {
  getUserNotifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const list = await notificationService.getUserNotifications(req.user!.userId);
      return sendSuccess(res, list, 'Notifications fetched');
    } catch (error) {
      next(error);
    }
  };

  markRead = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const notif = await notificationService.markAsRead(id);
      return sendSuccess(res, notif, 'Notification marked as read');
    } catch (error) {
      next(error);
    }
  };

  markAllRead = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await notificationService.markAllAsRead(req.user!.userId);
      return sendSuccess(res, null, 'All notifications marked as read');
    } catch (error) {
      next(error);
    }
  };

  broadcast = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { title, message, type, targetRole } = req.body;
      const result = await notificationService.broadcastNotification({ title, message, type, targetRole });
      return sendSuccess(res, result, 'Broadcast notification dispatched');
    } catch (error) {
      next(error);
    }
  };
}

export const notificationController = new NotificationController();
