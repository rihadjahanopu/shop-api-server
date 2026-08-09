import { z } from 'zod';

export const createReviewSchema = z.object({
  productId: z.string().uuid('Invalid Product ID'),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  comment: z.string().min(2, 'Comment must be at least 2 characters'),
});

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5').optional(),
  comment: z.string().min(2, 'Comment must be at least 2 characters').optional(),
});

export const reviewQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? Math.max(parseInt(val, 10), 1) : 1)),
  limit: z.string().optional().transform((val) => (val ? Math.min(Math.max(parseInt(val, 10), 1), 100) : 10)),
  productId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  rating: z.string().optional().transform((val) => (val ? parseInt(val, 10) : undefined)),
  sortBy: z.enum(['createdAt', 'rating']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type ReviewQueryParams = z.infer<typeof reviewQuerySchema>;
