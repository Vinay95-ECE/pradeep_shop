import { Offer } from '../models/Offer.model';
import { NotFoundError } from '../errors/AppError';

export class OfferService {
  async getOffers(status?: string) {
    const filter: any = {};
    if (status) filter.status = status;
    return Offer.find(filter).sort({ startDate: -1 });
  }

  async getActiveOffers() {
    const now = new Date();
    return Offer.find({
      status: 'ACTIVE',
      startDate: { $lte: now },
      endDate: { $gte: now }
    }).sort({ startDate: -1 });
  }

  async createOffer(data: any) {
    return Offer.create(data);
  }

  async updateOffer(id: string, data: any) {
    const offer = await Offer.findByIdAndUpdate(id, data, { new: true });
    if (!offer) throw new NotFoundError('Offer campaign not found');
    return offer;
  }
}

export const offerService = new OfferService();
