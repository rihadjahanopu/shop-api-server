import prisma from '../lib/prisma.js';
import { AppError } from '../utils/appError.js';
import { CreateCategoryInput, UpdateCategoryInput, CategoryQueryParams } from '../validations/category.validation.js';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export class CategoryService {
  static async createCategory(input: CreateCategoryInput) {
    const slug = input.slug ? slugify(input.slug) : slugify(input.name);

    const existingName = await prisma.category.findFirst({
      where: {
        OR: [{ name: input.name }, { slug }],
        isDeleted: false,
      },
    });

    if (existingName) {
      throw new AppError('Category with this name or slug already exists', 409, 'DUPLICATE_CATEGORY');
    }

    return await prisma.category.create({
      data: {
        name: input.name,
        slug,
        description: input.description || null,
      },
    });
  }

  static async getCategories(query: CategoryQueryParams) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = { isDeleted: false };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
        include: {
          _count: {
            select: { products: true },
          },
        },
      }),
      prisma.category.count({ where }),
    ]);

    return {
      data: categories,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getCategoryById(id: string) {
    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }

    return category;
  }

  static async updateCategory(id: string, input: UpdateCategoryInput) {
    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
    });

    if (!category) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }

    const updateData: any = {};
    if (input.name) updateData.name = input.name;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.name || input.slug) {
      updateData.slug = input.slug ? slugify(input.slug) : slugify(input.name || category.name);
    }

    if (updateData.name || updateData.slug) {
      const existing = await prisma.category.findFirst({
        where: {
          NOT: { id },
          isDeleted: false,
          OR: [
            ...(updateData.name ? [{ name: updateData.name }] : []),
            ...(updateData.slug ? [{ slug: updateData.slug }] : []),
          ],
        },
      });

      if (existing) {
        throw new AppError('Category with this name or slug already exists', 409, 'DUPLICATE_CATEGORY');
      }
    }

    return await prisma.category.update({
      where: { id },
      data: updateData,
    });
  }

  static async deleteCategory(id: string) {
    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }

    await prisma.category.update({
      where: { id },
      data: { isDeleted: true },
    });

    return { id, message: 'Category soft deleted successfully' };
  }
}
