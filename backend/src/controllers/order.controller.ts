import { Response, NextFunction } from 'express';
import { orderService } from '../services/order.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { BadRequestError } from '../errors/AppError';

export class OrderController {
  calculateCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { items, couponCode } = req.body;
      const calculation = await orderService.calculateCart(items || [], couponCode);
      return sendSuccess(res, calculation, 'Cart price calculation complete');
    } catch (error) {
      next(error);
    }
  };

  createOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const patientId = req.body.patientId || req.user!.patientId;
      if (!patientId) throw new BadRequestError('Patient ID required');

      const idempotencyKey = (req.headers['idempotency-key'] as string) || req.body.idempotencyKey;

      const order = await orderService.createOrder({
        patientId,
        items: req.body.items,
        shippingAddress: req.body.shippingAddress,
        prescriptionId: req.body.prescriptionId,
        couponCode: req.body.couponCode,
        idempotencyKey,
        userId: req.user!.userId
      });

      return sendSuccess(res, order, 'Order created successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  getPatientOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const patientId = (req.params.patientId as string) || req.user!.patientId;
      const orders = await orderService.getPatientOrders(patientId!);
      return sendSuccess(res, orders, 'Orders fetched');
    } catch (error) {
      next(error);
    }
  };

  getOrderById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const order = await orderService.getOrderById(id);
      return sendSuccess(res, order, 'Order details fetched');
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const { status } = req.body;
      const order = await orderService.updateOrderStatus(id, status);
      return sendSuccess(res, order, `Order status updated to ${status}`);
    } catch (error) {
      next(error);
    }
  };
}

export const orderController = new OrderController();
