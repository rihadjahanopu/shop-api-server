import { Router } from 'express';
import { UserController } from '../controllers/user.controller.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { createUserSchema, updateUserSchema } from '../validations/user.validation.js';

const router = Router();

// Admin only: create user & list all users
router.post('/', authenticate, authorize('ADMIN'), validateRequest(createUserSchema), UserController.createUser);
router.get('/', authenticate, authorize('ADMIN'), UserController.getUsers);

// Authenticated users: get, update, soft delete user
router.get('/:id', authenticate, UserController.getUserById);
router.patch('/:id', authenticate, validateRequest(updateUserSchema), UserController.updateUser);
router.delete('/:id', authenticate, authorize('ADMIN'), UserController.deleteUser);

export default router;
