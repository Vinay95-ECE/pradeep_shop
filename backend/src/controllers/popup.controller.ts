import { Request, Response, NextFunction } from 'express';
import { popupService } from '../services/popup.service';
import { sendSuccess } from '../utils/response.util';

export class PopupController {
  getActive = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const popups = await popupService.getActivePopups();
      return sendSuccess(res, popups, 'Active promotional popups fetched');
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const popups = await popupService.getAllPopups();
      return sendSuccess(res, popups, 'All popups fetched');
    } catch (error) {
      next(error);
    }
  };

  createPopup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const popup = await popupService.createPopup(req.body);
      return sendSuccess(res, popup, 'Popup created', 201);
    } catch (error) {
      next(error);
    }
  };

  trackMetric = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const { action } = req.body;
      const updated = await popupService.updateMetrics(id, action);
      return sendSuccess(res, updated, 'Metric recorded');
    } catch (error) {
      next(error);
    }
  };
}

export const popupController = new PopupController();
