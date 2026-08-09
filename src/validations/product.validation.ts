import { z } from 'zod';

export const createProductSchema = z.object({
  title: z.string().min(2, 'Product title must be at least 2 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  price: z.number().positive('Price must be greater than 0'),
  stock: z.number().int().nonnegative('Stock cannot be negative').optional().default(0),
  categoryId: z.string().uuid('Invalid Category ID'),
  imageUrl: z.string().url('Invalid image URL').optional().nullable(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional().default('ACTIVE'),
});

export const updateProductSchema = z.object({
  title: z.string().min(2, 'Product title must be at least 2 characters').optional(),
  description: z.string().min(5, 'Description must be at least 5 characters').optional(),
  price: z.number().positive('Price must be greater than 0').optional(),
  stock: z.number().int().nonnegative('Stock cannot be negative').optional(),
  categoryId: z.string().uuid('Invalid Category ID').optional(),
  imageUrl: z.string().url('Invalid image URL').optional().nullable(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
});

export const productQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? Math.max(parseInt(val, 10), 1) : 1)),
  limit: z.string().optional().transform((val) => (val ? Math.min(Math.max(parseInt(val, 10), 1), 100) : 10)),
  search: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'ARCHIVED']).optional(),
  minPrice: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  maxPrice: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  sortBy: z.enum(['createdAt', 'price', 'title', 'stock']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryParams = z.infer<typeof productQuerySchema>;
