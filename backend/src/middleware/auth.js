import { AppError } from '../utils/AppError.js';
import { verifyAccessToken, ACCESS_COOKIE } from '../utils/tokens.js';

/**
 * Require a valid access token (from the httpOnly cookie or an
 * `Authorization: Bearer <token>` header). Attaches req.user = { id, role, email }.
 */
export function requireAuth(req, res, next) {
  const fromCookie = req.cookies?.[ACCESS_COOKIE];
  const header = req.headers.authorization;
  const fromHeader = header?.startsWith('Bearer ') ? header.slice(7) : null;
  const token = fromCookie || fromHeader;

  if (!token) {
    return next(AppError.unauthorized());
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role, email: payload.email };
    return next();
  } catch {
    return next(AppError.unauthorized('Invalid or expired token', 'INVALID_TOKEN'));
  }
}

/** Restrict a route to specific roles. Use after requireAuth. */
export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return next(AppError.unauthorized());
  if (!roles.includes(req.user.role)) {
    return next(AppError.forbidden());
  }
  return next();
};
