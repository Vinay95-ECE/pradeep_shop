import { Request, Response, NextFunction } from 'express';
import { categoryService } from '../services/category.service';
import { sendSuccess } from '../utils/response.util';

export class CategoryController {
  getCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const type = req.query.type as 'PHARMACY' | 'PATHOLOGY';
      const categories = await categoryService.getCategories(type);
      return sendSuccess(res, categories, 'Categories fetched');
    } catch (error) {
      next(error);
    }
  };

  createCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await categoryService.createCategory(req.body);
      return sendSuccess(res, category, 'Category created', 201);
    } catch (error) {
      next(error);
    }
  };

  updateCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const category = await categoryService.updateCategory(id, req.body);
      return sendSuccess(res, category, 'Category updated');
    } catch (error) {
      next(error);
    }
  };
}

export const categoryController = new CategoryController();
