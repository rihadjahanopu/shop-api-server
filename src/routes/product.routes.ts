import { Router } from 'express';
import { ProductController } from '../controllers/product.controller.js';
import { authenticateWithMockFallback } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { createProductSchema, updateProductSchema } from '../validations/product.validation.js';

const router = Router();

// Public read routes
router.get('/', ProductController.getProducts);
router.get('/:id', ProductController.getProductById);

// Authenticated product routes (Product owner can update/delete their own product; ADMIN can manage any product)
router.post('/', authenticateWithMockFallback, validateRequest(createProductSchema), ProductController.createProduct);
router.patch('/:id', authenticateWithMockFallback, validateRequest(updateProductSchema), ProductController.updateProduct);
router.delete('/:id', authenticateWithMockFallback, ProductController.deleteProduct);

export default router;
