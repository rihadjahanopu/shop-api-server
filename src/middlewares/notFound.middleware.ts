import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response.js';

export const notFoundHandler = (req: Request, res: Response, _next: NextFunction): Response => {
  return sendError(
    res,
    404,
    `Route ${req.method} ${req.originalUrl} not found`,
    'NOT_FOUND'
  );
};
