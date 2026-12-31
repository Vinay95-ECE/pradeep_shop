import { redisClient } from '../config/redis.config';
import { Cart, ICart, ICartItem } from '../models/Cart.model';
import { Types } from 'mongoose';
import logger from '../config/logger';

/**
 * CartService provides fast cart operations using Redis and ensures durability
 * by writing through to MongoDB.
 */
export class CartService {
  private readonly redisPrefix = 'cart:'; // key pattern: cart:<userId>

  private getRedisKey(userId: string) {
    return `${this.redisPrefix}${userId}`;
  }

  /** Retrieve cart items for a user */
  async getCart(userId: string): Promise<ICartItem[]> {
    const key = this.getRedisKey(userId);
    const data = await redisClient.hgetall(key);
    if (Object.keys(data).length) {
      // Redis stores each medicineId as field with quantity as value
      return Object.entries(data).map(([medicineId, qty]) => ({
        medicineId: new Types.ObjectId(medicineId),
        quantity: Number(qty)
      }));
    }
    // Fallback to MongoDB
    const cart = await Cart.findOne({ userId }).lean();
    return cart?.items || [];
  }

  /** Add or update an item in the cart */
  async addItem(userId: string, medicineId: string, quantity: number): Promise<void> {
    const key = this.getRedisKey(userId);
    await redisClient.hset(key, medicineId, quantity.toString());
    // Write through to MongoDB for durability
    await Cart.updateOne(
      { userId },
      { $set: { [`items.$[elem].quantity`]: quantity } },
      {
        upsert: true,
        arrayFilters: [{ 'elem.medicineId': new Types.ObjectId(medicineId) }]
      }
    ).catch(async (err) => {
      // If the item does not exist, push it
      if (err?.code === 11000) {
        // ignore duplicate
      }
      const existing = await Cart.findOne({ userId });
      if (existing) {
        const found = existing.items.find(i => i.medicineId.toString() === medicineId);
        if (found) {
          found.quantity = quantity;
          await existing.save();
        } else {
          existing.items.push({ medicineId: new Types.ObjectId(medicineId), quantity });
          await existing.save();
        }
      } else {
        await Cart.create({ userId, items: [{ medicineId: new Types.ObjectId(medicineId), quantity }] });
      }
    });
  }

  /** Remove an item from the cart */
  async removeItem(userId: string, medicineId: string): Promise<void> {
    const key = this.getRedisKey(userId);
    await redisClient.hdel(key, medicineId);
    await Cart.updateOne({ userId }, { $pull: { items: { medicineId: new Types.ObjectId(medicineId) } } }).exec();
  }

  /** Clear the entire cart */
  async clearCart(userId: string): Promise<void> {
    const key = this.getRedisKey(userId);
    await redisClient.del(key);
    await Cart.updateOne({ userId }, { $set: { items: [] } }).exec();
  }

  /** Merge a guest cart (identified by a temporary UUID) into a logged‑in user cart */
  async mergeGuestCart(guestId: string, userId: string): Promise<void> {
    const guestKey = this.getRedisKey(guestId);
    const guestData = await redisClient.hgetall(guestKey);
    if (!Object.keys(guestData).length) return;

    const pipeline = redisClient.pipeline();
    for (const [medId, qty] of Object.entries(guestData)) {
      pipeline.hset(this.getRedisKey(userId), medId, qty);
    }
    pipeline.del(guestKey);
    await pipeline.exec();

    // Update MongoDB
    const items = Object.entries(guestData).map(([medicineId, quantity]) => ({
      medicineId: new Types.ObjectId(medicineId),
      quantity: Number(quantity)
    }));
    await Cart.updateOne({ userId }, { $push: { items: { $each: items } } }, { upsert: true }).exec();
  }
}

export const cartService = new CartService();
