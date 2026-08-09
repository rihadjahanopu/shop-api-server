import prisma from '../lib/prisma.js';
import { AppError } from '../utils/appError.js';
import { CreateProductInput, UpdateProductInput, ProductQueryParams } from '../validations/product.validation.js';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export class ProductService {
  static async createProduct(input: CreateProductInput, sellerId: string) {
    const category = await prisma.category.findFirst({
      where: { id: input.categoryId, isDeleted: false },
    });

    if (!category) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }

    let slug = slugify(input.title);
    const existingSlug = await prisma.product.findFirst({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }

    return await prisma.product.create({
      data: {
        title: input.title,
        slug,
        description: input.description,
        price: input.price,
        stock: input.stock || 0,
        imageUrl: input.imageUrl || null,
        status: input.status || 'ACTIVE',
        categoryId: input.categoryId,
        sellerId,
      },
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
        seller: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  static async getProducts(query: ProductQueryParams) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = { isDeleted: false };

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {};
      if (query.minPrice !== undefined) where.price.gte = query.minPrice;
      if (query.maxPrice !== undefined) where.price.lte = query.maxPrice;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
          seller: {
            select: { id: true, name: true, email: true },
          },
          _count: {
            select: { reviews: true, orders: true },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      data: products,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getProductById(id: string) {
    const product = await prisma.product.findFirst({
      where: { id, isDeleted: false },
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
        seller: {
          select: { id: true, name: true, email: true, avatar: true },
        },
        reviews: {
          where: { isDeleted: false },
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    return product;
  }

  static async updateProduct(id: string, input: UpdateProductInput, requestingUserId: string, requestingUserRole: string) {
    const product = await prisma.product.findFirst({
      where: { id, isDeleted: false },
    });

    if (!product) {
      throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    if (requestingUserRole !== 'ADMIN' && product.sellerId !== requestingUserId) {
      throw new AppError('Forbidden. You can only update your own products.', 403, 'FORBIDDEN');
    }

    if (input.categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: input.categoryId, isDeleted: false },
      });
      if (!category) {
        throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
      }
    }

    const updateData: any = { ...input };
    if (input.title) {
      updateData.slug = slugify(input.title);
    }

    return await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        seller: { select: { id: true, name: true, email: true } },
      },
    });
  }

  static async deleteProduct(id: string, requestingUserId: string, requestingUserRole: string) {
    const product = await prisma.product.findFirst({
      where: { id, isDeleted: false },
    });

    if (!product) {
      throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
    }

    if (requestingUserRole !== 'ADMIN' && product.sellerId !== requestingUserId) {
      throw new AppError('Forbidden. You can only delete your own products.', 403, 'FORBIDDEN');
    }

    await prisma.product.update({
      where: { id },
      data: { isDeleted: true },
    });

    return { id, message: 'Product soft deleted successfully' };
  }
}
