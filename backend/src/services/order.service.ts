import { Order, IOrder } from '../models/Order.model';
import { Medicine } from '../models/Medicine.model';
import { InventoryTransaction } from '../models/InventoryTransaction.model';
import { Coupon } from '../models/Coupon.model';
import { Prescription } from '../models/Prescription.model';
import { BadRequestError, NotFoundError } from '../errors/AppError';

export class OrderService {
  async calculateCart(items: Array<{ medicineId: string; quantity: number }>, couponCode?: string) {
    let subtotal = 0;
    let taxAmount = 0;
    const itemSnapshots: any[] = [];
    let requiresPrescription = false;

    for (const item of items) {
      const medicine = await Medicine.findById(item.medicineId);
      if (!medicine || medicine.status !== 'ACTIVE') {
        throw new NotFoundError(`Medicine with ID ${item.medicineId} is unavailable`);
      }

      if (medicine.stock < item.quantity) {
        throw new BadRequestError(`Insufficient stock for ${medicine.name}. Available: ${medicine.stock}, Requested: ${item.quantity}`);
      }

      if (medicine.prescriptionRequired) {
        requiresPrescription = true;
      }

      const unitPrice = medicine.sellingPrice;
      const itemSubtotal = unitPrice * item.quantity;
      const itemTax = (itemSubtotal * medicine.taxPercent) / 100;
      const finalItemPrice = itemSubtotal + itemTax;

      subtotal += itemSubtotal;
      taxAmount += itemTax;

      itemSnapshots.push({
        medicineId: medicine._id,
        name: medicine.name,
        SKU: medicine.SKU,
        quantity: item.quantity,
        unitPrice,
        tax: itemTax,
        discount: 0,
        finalPrice: finalItemPrice
      });
    }

    let discountAmount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), status: 'ACTIVE' });
      if (coupon && coupon.endDate >= new Date() && subtotal >= coupon.minimumOrderValue) {
        if (coupon.discountType === 'PERCENTAGE') {
          discountAmount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maximumDiscount && discountAmount > coupon.maximumDiscount) {
            discountAmount = coupon.maximumDiscount;
          }
        } else {
          discountAmount = coupon.discountValue;
        }
      }
    }

    const deliveryFee = subtotal > 500 ? 0 : 50; // Free delivery above 500
    const totalAmount = Math.max(0, subtotal + taxAmount + deliveryFee - discountAmount);

    return {
      items: itemSnapshots,
      subtotal,
      taxAmount,
      deliveryFee,
      discountAmount,
      totalAmount,
      requiresPrescription
    };
  }

  async createOrder(data: {
    patientId: string;
    items: Array<{ medicineId: string; quantity: number }>;
    shippingAddress: any;
    prescriptionId?: string;
    couponCode?: string;
    idempotencyKey?: string;
    userId: string;
  }) {
    if (data.idempotencyKey) {
      const existing = await Order.findOne({ idempotencyKey: data.idempotencyKey });
      if (existing) return existing;
    }

    const calculation = await this.calculateCart(data.items, data.couponCode);

    if (calculation.requiresPrescription) {
      if (!data.prescriptionId) {
        throw new BadRequestError('Prescription is required for one or more medicines in your cart');
      }
      const rx = await Prescription.findById(data.prescriptionId);
      if (!rx || rx.status !== 'APPROVED') {
        throw new BadRequestError('Provided prescription must be verified and APPROVED before placing order');
      }
    }

    const count = await Order.countDocuments();
    const orderId = `PK-ORD-${100000 + count + 1}`;

    // Atomically reserve/deduct stock & log inventory transactions
    for (const item of calculation.items) {
      const updatedMed = await Medicine.findOneAndUpdate(
        { _id: item.medicineId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updatedMed) {
        throw new BadRequestError(`Stock deduction failed for ${item.name}. Concurrent purchase occurred.`);
      }

      await InventoryTransaction.create({
        medicineId: item.medicineId,
        type: 'SALE',
        quantityChange: -item.quantity,
        stockBefore: updatedMed.stock + item.quantity,
        stockAfter: updatedMed.stock,
        referenceId: orderId,
        performedBy: data.userId,
        remarks: `Order placement ${orderId}`
      });
    }

    const order = await Order.create({
      orderId,
      patientId: data.patientId,
      items: calculation.items,
      prescriptionId: data.prescriptionId,
      subtotal: calculation.subtotal,
      taxAmount: calculation.taxAmount,
      deliveryFee: calculation.deliveryFee,
      discountAmount: calculation.discountAmount,
      couponCode: data.couponCode,
      totalAmount: calculation.totalAmount,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      shippingAddress: data.shippingAddress,
      idempotencyKey: data.idempotencyKey
    });

    return order;
  }

  async getPatientOrders(patientId: string) {
    return Order.find({ patientId }).sort({ createdAt: -1 });
  }

  async getOrderById(orderId: string) {
    const order = await Order.findById(orderId).populate('patientId prescriptionId');
    if (!order) throw new NotFoundError('Order not found');
    return order;
  }

  async updateOrderStatus(orderId: string, status: any) {
    const order = await Order.findById(orderId);
    if (!order) throw new NotFoundError('Order not found');
    order.status = status;
    await order.save();
    return order;
  }
}

export const orderService = new OrderService();
