import { Category } from '../models/Category.model';
import { NotFoundError } from '../errors/AppError';

export class CategoryService {
  async getCategories(type?: 'PHARMACY' | 'PATHOLOGY') {
    const filter: any = { status: 'ACTIVE' };
    if (type) filter.type = type;
    return Category.find(filter).sort({ displayOrder: 1, name: 1 });
  }

  async createCategory(data: any) {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return Category.create({ ...data, slug });
  }

  async updateCategory(id: string, data: any) {
    const category = await Category.findByIdAndUpdate(id, data, { new: true });
    if (!category) throw new NotFoundError('Category not found');
    return category;
  }
}

export const categoryService = new CategoryService();
