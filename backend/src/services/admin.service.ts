import { Order } from '../models/Order.model';
import { InventoryTransaction } from '../models/InventoryTransaction.model';
import { Medicine } from '../models/Medicine.model';
import { PathologyBooking } from '../models/PathologyBooking.model';
import { PathologyReport } from '../models/PathologyReport.model';
import { Coupon } from '../models/Coupon.model';
import { Offer } from '../models/Offer.model';
import { Types } from 'mongoose';

/**
 * AdminService provides analytics and management utilities for admin users.
 */
export class AdminService {
  // Sales analytics – total sales, daily/weekly/monthly breakdowns, top medicines
  async getAnalytics() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday start

    const [totalSales, monthlySales, weeklySales, topMedicines] = await Promise.all([
      Order.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } }
      ]),
      Order.aggregate([
        { $match: { status: 'COMPLETED', createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, monthlyRevenue: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $match: { status: 'COMPLETED', createdAt: { $gte: startOfWeek } } },
        { $group: { _id: null, weeklyRevenue: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.medicineId', soldQty: { $sum: '$items.quantity' }, revenue: { $sum: '$items.finalPrice' } } },
        { $lookup: { from: 'medicines', localField: '_id', foreignField: '_id', as: 'medicine' } },
        { $unwind: '$medicine' },
        { $project: { medicineName: '$medicine.name', soldQty: 1, revenue: 1 } },
        { $sort: { soldQty: -1 } },
        { $limit: 10 }
      ])
    ]);

    return {
      totalSales: totalSales[0] || { totalRevenue: 0, orders: 0 },
      monthlySales: monthlySales[0] || { monthlyRevenue: 0 },
      weeklySales: weeklySales[0] || { weeklyRevenue: 0 },
      topMedicines: topMedicines || []
    };
  }

  // Coupon management CRUD – thin wrappers around the Coupon model
  async listCoupons() {
    return Coupon.find({}).sort({ createdAt: -1 }).lean();
  }

  async createCoupon(data: any) {
    const coupon = new Coupon(data);
    return coupon.save();
  }

  async updateCoupon(id: string, data: any) {
    return Coupon.findByIdAndUpdate(id, data, { new: true }).lean();
  }

  async deleteCoupon(id: string) {
    return Coupon.findByIdAndDelete(id);
  }

  // Marketing banner management – public images stored via Cloudinary
  async listBanners() {
    // Assuming a Banner model exists; using Offer model as placeholder for banner storage
    return Offer.find({ type: 'BANNER' }).lean();
  }

  async uploadBanner(fileBuffer: Buffer, folder: string, fileName: string) {
    // Use storageProvider abstraction (public upload)
    const { storageProvider } = await import('../utils/storageProvider');
    return storageProvider.uploadPublic(fileBuffer, folder, fileName);
  }

  async createBanner(data: any) {
    // Store banner metadata in Offer collection with type BANNER
    const banner = new Offer({ ...data, type: 'BANNER' } as any);
    return banner.save();
  }

  async deleteBanner(id: string) {
    return Offer.findByIdAndDelete(id);
  }

  // Pathology analytics – total tests, pending reports, revenue from pathology
  async getPathologyAnalytics() {
    const [totalBookings, pendingReports, revenue] = await Promise.all([
      PathologyBooking.countDocuments({}),
      PathologyReport.countDocuments({ status: { $ne: 'COMPLETED' } }),
      PathologyBooking.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ])
    ]);
    return { totalBookings, pendingReports, revenue: revenue[0] || { total: 0 } };
  }
}

export const adminService = new AdminService();
