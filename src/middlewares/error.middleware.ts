import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response.js';
import { AppError } from '../utils/appError.js';
import config from '../config/env.js';
import { Prisma } from '@prisma/client';

export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
  let details = err.details || undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorCode = err.errorCode;
    details = err.details;
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        statusCode = 409;
        message = `Unique constraint violation on field: ${(err.meta?.target as string[])?.join(', ') || 'field'}`;
        errorCode = 'DUPLICATE_ENTRY';
        details = err.meta;
        break;
      case 'P2025':
        statusCode = 404;
        message = 'Requested record not found';
        errorCode = 'RECORD_NOT_FOUND';
        break;
      case 'P2003':
        statusCode = 400;
        message = 'Foreign key constraint failed';
        errorCode = 'FOREIGN_KEY_FAILED';
        details = err.meta;
        break;
      default:
        statusCode = 400;
        message = `Database operation error (${err.code})`;
        errorCode = 'DATABASE_ERROR';
        break;
    }
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
    errorCode = 'INVALID_TOKEN';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your token has expired. Please log in again.';
    errorCode = 'TOKEN_EXPIRED';
  } else if (err.name === 'ZodError') {
    statusCode = 422;
    message = 'Validation failed';
    errorCode = 'VALIDATION_ERROR';
    details = err.errors;
  }

  if (config.nodeEnv === 'development' && !(err instanceof AppError)) {
    console.error('🔥 Error Stack:', err.stack || err);
  }

  return sendError(res, statusCode, message, errorCode, details);
};
