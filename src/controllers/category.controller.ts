import { Request, Response, NextFunction } from 'express';
import { CategoryService } from '../services/category.service.js';
import { sendSuccess } from '../utils/response.js';
import { categoryQuerySchema } from '../validations/category.validation.js';

export class CategoryController {
  static createCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const category = await CategoryService.createCategory(req.body);
      sendSuccess(res, 201, 'Category created successfully', { category });
    } catch (error) {
      next(error);
    }
  };

  static getCategories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = categoryQuerySchema.parse(req.query);
      const result = await CategoryService.getCategories(query);
      sendSuccess(res, 200, 'Categories retrieved successfully', result.data, result.meta);
    } catch (error) {
      next(error);
    }
  };

  static getCategoryById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const category = await CategoryService.getCategoryById(id);
      sendSuccess(res, 200, 'Category retrieved successfully', { category });
    } catch (error) {
      next(error);
    }
  };

  static updateCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const category = await CategoryService.updateCategory(id, req.body);
      sendSuccess(res, 200, 'Category updated successfully', { category });
    } catch (error) {
      next(error);
    }
  };

  static deleteCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const result = await CategoryService.deleteCategory(id);
      sendSuccess(res, 200, 'Category deleted successfully', result);
    } catch (error) {
      next(error);
    }
  };
}
