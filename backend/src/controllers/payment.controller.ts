import { Request, Response, NextFunction } from 'express';
import { paymentService } from '../services/payment.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { BadRequestError } from '../errors/AppError';

export class PaymentController {
  initiate = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const patientId = req.body.patientId || req.user!.patientId;
      if (!patientId) throw new BadRequestError('Patient ID required');

      const result = await paymentService.initiatePayment({
        orderId: req.body.orderId,
        bookingId: req.body.bookingId,
        patientId,
        provider: req.body.provider || 'RAZORPAY',
        amount: req.body.amount
      });

      return sendSuccess(res, result, 'Payment initiated');
    } catch (error) {
      next(error);
    }
  };

  verify = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const { paymentId, razorpayPaymentId, razorpaySignature, status } = req.body;
      const result = await paymentService.verifyPayment({
        paymentId,
        razorpayPaymentId,
        razorpaySignature,
        status: status || 'SUCCESS'
      });

      return sendSuccess(res, result, 'Payment verified successfully');
    } catch (error) {
      next(error);
    }
  };

  refund = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const paymentId = req.params.paymentId as string;
      const { amount } = req.body;
      const result = await paymentService.processRefund(paymentId, amount);
      return sendSuccess(res, result, 'Refund processed successfully');
    } catch (error) {
      next(error);
    }
  };
}

export const paymentController = new PaymentController();
