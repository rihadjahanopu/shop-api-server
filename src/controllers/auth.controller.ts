import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.js';
import { AuthenticatedRequest } from '../middlewares/auth.middleware.js';

export class AuthController {
  /**
   * POST /api/auth/register
   */
  static register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await AuthService.register(req.body);
      res.cookie('jwt_token', result.token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
        sameSite: 'lax',
      });
      sendSuccess(res, 201, 'User registered successfully', result);
    } catch (error) {
      next(error);
    }
  };

  /**
   * POST /api/auth/login
   */
  static login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await AuthService.login(req.body);
      res.cookie('jwt_token', result.token, {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
        sameSite: 'lax',
      });
      sendSuccess(res, 200, 'Login successful', result);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /api/auth/me
   */
  static getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const user = await AuthService.getMe(userId);
      sendSuccess(res, 200, 'User profile retrieved successfully', { user });
    } catch (error) {
      next(error);
    }
  };
}
