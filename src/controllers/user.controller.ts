import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service.js';
import { sendSuccess } from '../utils/response.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';
import { userQuerySchema } from '../validations/user.validation.js';

export class UserController {
  static createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const user = await UserService.createUser(req.body);
      sendSuccess(res, 201, 'User created successfully', { user });
    } catch (error) {
      next(error);
    }
  };

  static getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = userQuerySchema.parse(req.query);
      const result = await UserService.getUsers(query);
      sendSuccess(res, 200, 'Users retrieved successfully', result.data, result.meta);
    } catch (error) {
      next(error);
    }
  };

  static getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const user = await UserService.getUserById(id);
      sendSuccess(res, 200, 'User retrieved successfully', { user });
    } catch (error) {
      next(error);
    }
  };

  static updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const requestingUserId = req.user!.userId;
      const requestingUserRole = req.user!.role;
      const user = await UserService.updateUser(id, req.body, requestingUserId, requestingUserRole);
      sendSuccess(res, 200, 'User updated successfully', { user });
    } catch (error) {
      next(error);
    }
  };

  static deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = req.params.id as string;
      const result = await UserService.deleteUser(id);
      sendSuccess(res, 200, 'User deleted successfully', result);
    } catch (error) {
      next(error);
    }
  };
}
