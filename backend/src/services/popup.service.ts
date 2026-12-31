import { Popup } from '../models/Popup.model';
import { NotFoundError } from '../errors/AppError';

export class PopupService {
  async getActivePopups() {
    const now = new Date();
    return Popup.find({
      status: 'ACTIVE',
      startDate: { $lte: now },
      endDate: { $gte: now }
    }).sort({ createdAt: -1 });
  }

  async getAllPopups() {
    return Popup.find().sort({ createdAt: -1 });
  }

  async createPopup(data: any) {
    return Popup.create(data);
  }

  async updateMetrics(id: string, action: 'impression' | 'click' | 'dismissal') {
    const field = action === 'impression' ? 'impressions' : action === 'click' ? 'clicks' : 'dismissals';
    const popup = await Popup.findByIdAndUpdate(id, { $inc: { [field]: 1 } }, { new: true });
    if (!popup) throw new NotFoundError('Popup not found');
    return popup;
  }
}

export const popupService = new PopupService();
