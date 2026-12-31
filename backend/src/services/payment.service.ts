import crypto from 'crypto';
import { Payment } from '../models/Payment.model';
import { Order } from '../models/Order.model';
import { PathologyBooking } from '../models/PathologyBooking.model';
import { env } from '../config/env.config';
import { NotFoundError, BadRequestError } from '../errors/AppError';

export class PaymentService {
  async initiatePayment(data: {
    orderId?: string;
    bookingId?: string;
    patientId: string;
    provider: 'RAZORPAY' | 'STRIPE' | 'COD';
    amount: number;
  }) {
    const count = await Payment.countDocuments();
    const paymentId = `PK-PAY-${100000 + count + 1}`;

    let gatewayOrderId = `gateway_order_${Date.now()}`;
    if (data.provider === 'COD') {
      gatewayOrderId = `COD-${Date.now()}`;
    }

    const payment = await Payment.create({
      paymentId,
      orderId: data.orderId,
      bookingId: data.bookingId,
      patientId: data.patientId,
      provider: data.provider,
      transactionId: gatewayOrderId,
      amount: data.amount,
      status: data.provider === 'COD' ? 'SUCCESS' : 'PENDING'
    });

    if (data.provider === 'COD') {
      if (data.orderId) {
        await Order.findByIdAndUpdate(data.orderId, { paymentStatus: 'PAID', status: 'CONFIRMED' });
      }
      if (data.bookingId) {
        await PathologyBooking.findByIdAndUpdate(data.bookingId, { paymentStatus: 'PAID', status: 'CONFIRMED' });
      }
    }

    return {
      payment,
      razorpayKeyId: env.RAZORPAY_KEY_ID,
      gatewayOrderId
    };
  }

  async verifyPayment(data: {
    paymentId: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    status: 'SUCCESS' | 'FAILED';
  }) {
    const payment = await Payment.findById(data.paymentId);
    if (!payment) throw new NotFoundError('Payment record not found');

    if (data.status === 'SUCCESS') {
      payment.status = 'SUCCESS';
      payment.transactionId = data.razorpayPaymentId || payment.transactionId;
      await payment.save();

      if (payment.orderId) {
        await Order.findByIdAndUpdate(payment.orderId, { paymentStatus: 'PAID', status: 'CONFIRMED' });
      }
      if (payment.bookingId) {
        await PathologyBooking.findByIdAndUpdate(payment.bookingId, { paymentStatus: 'PAID', status: 'CONFIRMED' });
      }
    } else {
      payment.status = 'FAILED';
      await payment.save();

      if (payment.orderId) {
        await Order.findByIdAndUpdate(payment.orderId, { paymentStatus: 'FAILED' });
      }
    }

    return payment;
  }

  async processRefund(paymentId: string, amount?: number) {
    const payment = await Payment.findById(paymentId);
    if (!payment) throw new NotFoundError('Payment not found');
    if (payment.status !== 'SUCCESS') throw new BadRequestError('Only successful payments can be refunded');

    payment.status = 'REFUNDED';
    payment.refundId = `ref_${Date.now()}`;
    payment.refundAmount = amount || payment.amount;
    await payment.save();

    if (payment.orderId) {
      await Order.findByIdAndUpdate(payment.orderId, { paymentStatus: 'REFUNDED', status: 'REFUNDED' });
    }

    return payment;
  }
}

export const paymentService = new PaymentService();
