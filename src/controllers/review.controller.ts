import { Request, Response, NextFunction } from 'express';
import { ReviewService } from '../services/review.service.js';
import { sendSuccess } from '../utils/response.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';
import { reviewQuerySchema } from '../validations/review.validation.js';

export class ReviewController {
  static createReview = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const review = await ReviewService.createReview(req.body, userId);
      sendSuccess(res, 201, 'Review submitted successfully', { review });
    } catch (error) {
      next(error);
    }
  };

  static getReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = reviewQuerySchema.parse(req.query);
      const result = await ReviewService.getReviews(query);
      sendSuccess(res, 200, 'Reviews retrieved successfully', result.data, result.meta);
    } catch (error) {
      next(error);
    }
  };

  static getReviewById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const review = await ReviewService.getReviewById(id);
      sendSuccess(res, 200, 'Review retrieved successfully', { review });
    } catch (error) {
      next(error);
    }
  };

  static updateReview = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const requestingUserId = req.user!.userId;
      const requestingUserRole = req.user!.role;
      const review = await ReviewService.updateReview(id, req.body, requestingUserId, requestingUserRole);
      sendSuccess(res, 200, 'Review updated successfully', { review });
    } catch (error) {
      next(error);
    }
  };

  static deleteReview = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const requestingUserId = req.user!.userId;
      const requestingUserRole = req.user!.role;
      const result = await ReviewService.deleteReview(id, requestingUserId, requestingUserRole);
      sendSuccess(res, 200, 'Review deleted successfully', result);
    } catch (error) {
      next(error);
    }
  };
}
