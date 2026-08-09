import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt.js';
import { AppError } from '../utils/appError.js';
import prisma from '../lib/prisma.js';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const list: Record<string, string> = {};
  if (!cookieHeader) return list;

  cookieHeader.split(';').forEach((cookie) => {
    const parts = cookie.split('=');
    if (parts.length >= 2) {
      const name = parts.shift()!.trim();
      const value = parts.join('=').trim();
      if (name && value) list[name] = decodeURIComponent(value);
    }
  });

  return list;
}

function extractToken(req: Request): string | null {
  // 1. Authorization header: "Bearer <token>"
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const t = authHeader.split(' ')[1];
    if (t && t !== 'null' && t !== 'undefined') return t;
  }

  // 2. Cookie header: "jwt_token=<token>" or "token=<token>"
  const cookies = parseCookies(req.headers.cookie);
  const tokenCookie = cookies.jwt_token || cookies.token;
  if (tokenCookie && tokenCookie !== 'null' && tokenCookie !== 'undefined') {
    return tokenCookie;
  }

  return null;
}

/**
 * Strict authentication middleware — Requires a valid JWT token in Authorization header or Cookie.
 * Used for /api/auth/me, /api/users, and protected user endpoints.
 */
export const authenticate = (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void => {
  const token = extractToken(req);

  if (!token) {
    return next(new AppError('Unauthorized access. Token missing or invalid.', 401, 'UNAUTHORIZED'));
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return next(new AppError('Session expired or token invalid. Please log in again.', 401, 'INVALID_TOKEN'));
  }
};

/**
 * Mock fallback authentication middleware — Uses JWT token if provided;
 * if no token is sent, falls back to a public demo user (for JSONPlaceholder-style mock testing).
 */
export const authenticateWithMockFallback = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const token = extractToken(req);

  if (token) {
    try {
      const decoded = verifyToken(token);
      req.user = decoded;
      return next();
    } catch (error) {
      // Invalid token — fall through to public demo fallback
    }
  }

  // Fallback for public mock testing without token
  try {
    const defaultUser = await prisma.user.findFirst({
      where: { isDeleted: false },
      orderBy: { createdAt: 'asc' },
    });

    if (defaultUser) {
      req.user = {
        userId: defaultUser.id,
        role: defaultUser.role,
        email: defaultUser.email,
      };
      return next();
    }

    return next(new AppError('Unauthorized access.', 401, 'UNAUTHORIZED'));
  } catch (error) {
    return next(error);
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Unauthorized access.', 401, 'UNAUTHORIZED'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('Forbidden. You do not have permission to perform this action.', 403, 'FORBIDDEN'));
    }

    next();
  };
};
