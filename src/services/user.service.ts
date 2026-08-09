import prisma from '../lib/prisma.js';
import { hashPassword } from '../utils/password.js';
import { AppError } from '../utils/appError.js';
import { CreateUserInput, UpdateUserInput, UserQueryParams } from '../validations/user.validation.js';

export class UserService {
  static async createUser(input: CreateUserInput) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (existing) {
      throw new AppError('User with this email already exists', 409, 'DUPLICATE_EMAIL');
    }

    const hashedPassword = await hashPassword(input.password);

    return await prisma.user.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        password: hashedPassword,
        role: input.role || 'USER',
        avatar: input.avatar || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  static async getUsers(query: UserQueryParams) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {
      isDeleted: false,
    };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.role) {
      where.role = query.role;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [query.sortBy || 'createdAt']: query.sortOrder || 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          avatar: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data: users,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getUserById(id: string) {
    const user = await prisma.user.findFirst({
      where: { id, isDeleted: false },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    return user;
  }

  static async updateUser(id: string, input: UpdateUserInput, requestingUserId: string, requestingUserRole: string) {
    if (requestingUserRole !== 'ADMIN' && requestingUserId !== id) {
      throw new AppError('Forbidden. You can only update your own profile.', 403, 'FORBIDDEN');
    }

    const user = await prisma.user.findFirst({
      where: { id, isDeleted: false },
    });

    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    const updateData: any = {};
    if (input.name) updateData.name = input.name;
    if (input.avatar !== undefined) updateData.avatar = input.avatar;

    if (input.email && input.email.toLowerCase() !== user.email) {
      const existingEmail = await prisma.user.findUnique({
        where: { email: input.email.toLowerCase() },
      });
      if (existingEmail) {
        throw new AppError('Email is already taken', 409, 'DUPLICATE_EMAIL');
      }
      updateData.email = input.email.toLowerCase();
    }

    if (input.password) {
      updateData.password = await hashPassword(input.password);
    }

    if (input.role && requestingUserRole === 'ADMIN') {
      updateData.role = input.role;
    }

    return await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  static async deleteUser(id: string) {
    const user = await prisma.user.findFirst({
      where: { id, isDeleted: false },
    });

    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    await prisma.user.update({
      where: { id },
      data: { isDeleted: true },
    });

    return { id, message: 'User soft deleted successfully' };
  }
}
