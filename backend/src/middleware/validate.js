import { AppError } from '../utils/AppError.js';

/**
 * Validate and coerce request parts against a Zod schema shaped like
 * { body?, query?, params? }. On success, the parsed values replace the
 * originals so downstream handlers receive typed, trimmed data.
 */
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const issues = result.error.issues.map((i) => ({
      path: i.path.join('.'),
      message: i.message,
    }));
    const message = issues.map((i) => `${i.path}: ${i.message}`).join('; ');
    const err = AppError.badRequest(message || 'Invalid request', 'VALIDATION_ERROR');
    err.details = issues;
    return next(err);
  }

  if (result.data.body !== undefined) req.body = result.data.body;
  if (result.data.query !== undefined) req.validatedQuery = result.data.query;
  if (result.data.params !== undefined) req.params = result.data.params;
  return next();
};
