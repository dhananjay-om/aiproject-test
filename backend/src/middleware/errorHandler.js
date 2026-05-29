import { AppError } from '../utils/AppError.js';
import { isProd } from '../config/env.js';

export function notFound(req, res, next) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let error = err;

  // Normalize common non-AppError errors into AppErrors.
  if (error?.name === 'ValidationError') {
    error = AppError.badRequest(error.message, 'VALIDATION_ERROR');
  } else if (error?.name === 'CastError') {
    error = AppError.badRequest(`Invalid value for "${error.path}"`, 'CAST_ERROR');
  } else if (error?.code === 11000) {
    const field = Object.keys(error.keyValue ?? {})[0] ?? 'field';
    error = AppError.conflict(`A record with that ${field} already exists`, 'DUPLICATE_KEY');
  } else if (error?.name === 'JsonWebTokenError' || error?.name === 'TokenExpiredError') {
    error = AppError.unauthorized('Invalid or expired token', 'INVALID_TOKEN');
  }

  const statusCode = error.statusCode ?? 500;

  if (statusCode >= 500) {
    console.error('Unhandled error:', err);
  }

  res.status(statusCode).json({
    error: {
      code: error.code ?? 'INTERNAL',
      message: statusCode >= 500 && isProd ? 'Something went wrong' : error.message,
      ...(isProd ? {} : { stack: statusCode >= 500 ? err.stack : undefined }),
    },
  });
}
