import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { createReviewSchema, updateReviewSchema } from '../validations/review.validation.js';

const router = Router();

// Public read routes
router.get('/', ReviewController.getReviews);
router.get('/:id', ReviewController.getReviewById);

// Authenticated user write routes
router.post('/', authenticate, validateRequest(createReviewSchema), ReviewController.createReview);
router.patch('/:id', authenticate, validateRequest(updateReviewSchema), ReviewController.updateReview);
router.delete('/:id', authenticate, ReviewController.deleteReview);

export default router;
