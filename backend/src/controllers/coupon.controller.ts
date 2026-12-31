import { Request, Response, NextFunction } from 'express';
import { couponService } from '../services/coupon.service';
import { sendSuccess } from '../utils/response.util';

export class CouponController {
  getCoupons = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const coupons = await couponService.getCoupons();
      return sendSuccess(res, coupons, 'Coupons list fetched');
    } catch (error) {
      next(error);
    }
  };

  validate = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code, cartTotal } = req.body;
      const result = await couponService.validateCoupon(code, cartTotal);
      return sendSuccess(res, result, 'Coupon validated successfully');
    } catch (error) {
      next(error);
    }
  };

  createCoupon = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const coupon = await couponService.createCoupon(req.body);
      return sendSuccess(res, coupon, 'Coupon created', 201);
    } catch (error) {
      next(error);
    }
  };
}

export const couponController = new CouponController();
