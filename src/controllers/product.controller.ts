import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service.js';
import { sendSuccess } from '../utils/response.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';
import { productQuerySchema } from '../validations/product.validation.js';

export class ProductController {
  static createProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const sellerId = req.user!.userId;
      const product = await ProductService.createProduct(req.body, sellerId);
      sendSuccess(res, 201, 'Product created successfully', { product });
    } catch (error) {
      next(error);
    }
  };

  static getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = productQuerySchema.parse(req.query);
      const result = await ProductService.getProducts(query);
      sendSuccess(res, 200, 'Products retrieved successfully', result.data, result.meta);
    } catch (error) {
      next(error);
    }
  };

  static getProductById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const product = await ProductService.getProductById(id);
      sendSuccess(res, 200, 'Product retrieved successfully', { product });
    } catch (error) {
      next(error);
    }
  };

  static updateProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const requestingUserId = req.user!.userId;
      const requestingUserRole = req.user!.role;
      const product = await ProductService.updateProduct(id, req.body, requestingUserId, requestingUserRole);
      sendSuccess(res, 200, 'Product updated successfully', { product });
    } catch (error) {
      next(error);
    }
  };

  static deleteProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const requestingUserId = req.user!.userId;
      const requestingUserRole = req.user!.role;
      const result = await ProductService.deleteProduct(id, requestingUserId, requestingUserRole);
      sendSuccess(res, 200, 'Product deleted successfully', result);
    } catch (error) {
      next(error);
    }
  };
}
