import prisma from '../lib/prisma.js';
import { AppError } from '../utils/appError.js';
import { CreateReviewInput, UpdateReviewInput, ReviewQueryParams } from '../validations/review.validation.js';

export class ReviewService {
  static async createReview(input: CreateReviewInput, userId: string) {
    const product = await prisma.product.findFirst({
      where: { id: input.productId, isDeleted: false },
    });

    if (!product) {
      throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        productId: input.productId,
        userId,
        isDeleted: false,
      },
    });

    if (existingReview) {
      throw new AppError('You have already submitted a review for this product', 409, 'DUPLICATE_REVIEW');
    }

    return await prisma.review.create({
      data: {
        rating: input.rating,
        comment: input.comment,
        productId: input.productId,
        userId,
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        product: { select: { id: true, title: true } },
      },
    });
  }

  static async getReviews(query: ReviewQueryParams) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = { isDeleted: false };

    if (query.productId) {
      where.productId = query.productId;
    }

    if (query.userId) {
      where.userId = query.userId;
    }

    if (query.rating) {
      where.rating = query.rating;
    }

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
          product: { select: { id: true, title: true, slug: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    return {
      data: reviews,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getReviewById(id: string) {
    const review = await prisma.review.findFirst({
      where: { id, isDeleted: false },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        product: { select: { id: true, title: true, slug: true } },
      },
    });

    if (!review) {
      throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
    }

    return review;
  }

  static async updateReview(id: string, input: UpdateReviewInput, requestingUserId: string, requestingUserRole: string) {
    const review = await prisma.review.findFirst({
      where: { id, isDeleted: false },
    });

    if (!review) {
      throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
    }

    if (requestingUserRole !== 'ADMIN' && review.userId !== requestingUserId) {
      throw new AppError('Forbidden. You can only update your own review.', 403, 'FORBIDDEN');
    }

    return await prisma.review.update({
      where: { id },
      data: input,
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        product: { select: { id: true, title: true } },
      },
    });
  }

  static async deleteReview(id: string, requestingUserId: string, requestingUserRole: string) {
    const review = await prisma.review.findFirst({
      where: { id, isDeleted: false },
    });

    if (!review) {
      throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
    }

    if (requestingUserRole !== 'ADMIN' && review.userId !== requestingUserId) {
      throw new AppError('Forbidden. You can only delete your own review.', 403, 'FORBIDDEN');
    }

    await prisma.review.update({
      where: { id },
      data: { isDeleted: true },
    });

    return { id, message: 'Review soft deleted successfully' };
  }
}
