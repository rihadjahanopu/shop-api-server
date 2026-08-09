import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { createCategorySchema, updateCategorySchema } from '../validations/category.validation.js';

const router = Router();

// Public / Authenticated read routes
router.get('/', CategoryController.getCategories);
router.get('/:id', CategoryController.getCategoryById);

// Admin-only management routes
router.post('/', authenticate, authorize('ADMIN'), validateRequest(createCategorySchema), CategoryController.createCategory);
router.patch('/:id', authenticate, authorize('ADMIN'), validateRequest(updateCategorySchema), CategoryController.updateCategory);
router.delete('/:id', authenticate, authorize('ADMIN'), CategoryController.deleteCategory);

export default router;
