import { Request, Response, NextFunction } from 'express';
import { cartService } from '../services/cart.service';
import { sendSuccess } from '../utils/response.util';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { BadRequestError } from '../errors/AppError';

export class CartController {
  /** Get current user's cart */
  getCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const items = await cartService.getCart(userId);
      return sendSuccess(res, items, 'Cart fetched');
    } catch (error) {
      next(error);
    }
  };

  /** Add or update an item */
  addItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const { medicineId, quantity } = req.body;
      if (!medicineId || typeof quantity !== 'number') {
        throw new BadRequestError('medicineId and quantity are required');
      }
      await cartService.addItem(userId, medicineId, quantity);
      return sendSuccess(res, null, 'Item added to cart');
    } catch (error) {
      next(error);
    }
  };

  /** Remove an item */
  removeItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const { medicineId } = req.body;
      if (!medicineId) throw new BadRequestError('medicineId required');
      await cartService.removeItem(userId, medicineId);
      return sendSuccess(res, null, 'Item removed from cart');
    } catch (error) {
      next(error);
    }
  };

  /** Clear cart */
  clearCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      await cartService.clearCart(userId);
      return sendSuccess(res, null, 'Cart cleared');
    } catch (error) {
      next(error);
    }
  };
}

export const cartController = new CartController();
