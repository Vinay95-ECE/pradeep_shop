import { Request, Response, NextFunction } from 'express';
import { analyticsService } from '../services/analytics.service';
import { sendSuccess } from '../utils/response.util';

export class AnalyticsController {
  getOverview = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await analyticsService.getDashboardOverview();
      return sendSuccess(res, data, 'Analytics dashboard data fetched');
    } catch (error) {
      next(error);
    }
  };
}

export const analyticsController = new AnalyticsController();
