import { Coupon } from '../models/Coupon.model';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export class CouponService {
  async getCoupons() {
    return Coupon.find().sort({ createdAt: -1 });
  }

  async validateCoupon(code: string, cartTotal: number) {
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), status: 'ACTIVE' });
    if (!coupon) throw new NotFoundError('Invalid or inactive coupon code');

    const now = new Date();
    if (coupon.endDate < now) throw new BadRequestError('Coupon code has expired');
    if (cartTotal < coupon.minimumOrderValue) {
      throw new BadRequestError(`Minimum order value for coupon ${code} is ₹${coupon.minimumOrderValue}`);
    }

    let discountAmount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = (cartTotal * coupon.discountValue) / 100;
      if (coupon.maximumDiscount && discountAmount > coupon.maximumDiscount) {
        discountAmount = coupon.maximumDiscount;
      }
    } else {
      discountAmount = coupon.discountValue;
    }

    return { coupon, discountAmount };
  }

  async createCoupon(data: any) {
    return Coupon.create({ ...data, code: data.code.toUpperCase() });
  }
}

export const couponService = new CouponService();
