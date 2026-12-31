import { Request, Response, NextFunction } from 'express';
import { offerService } from '../services/offer.service';
import { sendSuccess } from '../utils/response.util';

export class OfferController {
  getOffers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const status = req.query.status as string;
      const list = await offerService.getOffers(status);
      return sendSuccess(res, list, 'Offers list fetched');
    } catch (error) {
      next(error);
    }
  };

  getActive = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const active = await offerService.getActiveOffers();
      return sendSuccess(res, active, 'Active offers fetched');
    } catch (error) {
      next(error);
    }
  };

  createOffer = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const offer = await offerService.createOffer(req.body);
      return sendSuccess(res, offer, 'Offer campaign created', 201);
    } catch (error) {
      next(error);
    }
  };

  updateOffer = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const offer = await offerService.updateOffer(id, req.body);
      return sendSuccess(res, offer, 'Offer campaign updated');
    } catch (error) {
      next(error);
    }
  };
}

export const offerController = new OfferController();
