import { Response, NextFunction } from 'express';
import { adminService } from '../services/admin.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class AdminController {
  // Analytics endpoint
  getAnalytics = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const data = await adminService.getAnalytics();
      return sendSuccess(res, data, 'Analytics data');
    } catch (error) {
      next(error);
    }
  };

  // Coupon CRUD (list, create, update, delete)
  listCoupons = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const coupons = await adminService.listCoupons();
      return sendSuccess(res, coupons, 'Coupons list');
    } catch (error) {
      next(error);
    }
  };

  createCoupon = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const coupon = await adminService.createCoupon(req.body);
      return sendSuccess(res, coupon, 'Coupon created', 201);
    } catch (error) {
      next(error);
    }
  };

  updateCoupon = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const coupon = await adminService.updateCoupon(id, req.body);
      return sendSuccess(res, coupon, 'Coupon updated');
    } catch (error) {
      next(error);
    }
  };

  deleteCoupon = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      await adminService.deleteCoupon(id);
      return sendSuccess(res, null, 'Coupon deleted');
    } catch (error) {
      next(error);
    }
  };

  // Marketing banner CRUD (uses public Cloudinary upload via storageProvider)
  listBanners = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const banners = await adminService.listBanners();
      return sendSuccess(res, banners, 'Banners list');
    } catch (error) {
      next(error);
    }
  };

  createBanner = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Expect file buffer and metadata in request (multipart handled by middleware)
      const { file, body } = req as any; // file from multer
      const upload = await adminService.uploadBanner(file.buffer, body.folder, file.originalname);
      const banner = await adminService.createBanner({ ...body, ...upload });
      return sendSuccess(res, banner, 'Banner created', 201);
    } catch (error) {
      next(error);
    }
  };

  deleteBanner = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      await adminService.deleteBanner(id);
      return sendSuccess(res, null, 'Banner deleted');
    } catch (error) {
      next(error);
    }
  };
}

export const adminController = new AdminController();
