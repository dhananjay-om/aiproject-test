/**
 * Operational error with an HTTP status code. Anything thrown as an AppError
 * is considered "expected" and surfaced to the client; everything else is
 * treated as a 500 by the central error handler.
 */
export class AppError extends Error {
  constructor(statusCode, message, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code ?? httpCodeFor(statusCode);
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }

  static badRequest(message, code) {
    return new AppError(400, message, code);
  }
  static unauthorized(message = 'Authentication required', code) {
    return new AppError(401, message, code);
  }
  static forbidden(message = 'You do not have permission to do that', code) {
    return new AppError(403, message, code);
  }
  static notFound(message = 'Resource not found', code) {
    return new AppError(404, message, code);
  }
  static conflict(message, code) {
    return new AppError(409, message, code);
  }
}

function httpCodeFor(status) {
  const map = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    500: 'INTERNAL',
  };
  return map[status] ?? 'ERROR';
}
