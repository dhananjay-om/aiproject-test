import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';

export const ACCESS_COOKIE = 'acc';
export const REFRESH_COOKIE = 'rfh';

const REFRESH_MS = env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000;

export function signAccessToken(user) {
  return jwt.sign(
    { sub: String(user._id), role: user.role, email: user.email },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN },
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

/** Opaque random refresh token (raw value handed to client; only the hash is stored). */
export function generateRefreshToken() {
  const raw = crypto.randomBytes(32).toString('hex');
  return raw;
}

export async function hashToken(raw) {
  return bcrypt.hash(raw, 10);
}

export async function compareToken(raw, hash) {
  return bcrypt.compare(raw, hash);
}

export function refreshExpiryDate() {
  return new Date(Date.now() + REFRESH_MS);
}

const baseCookieOpts = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: 'lax',
  path: '/',
};

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(ACCESS_COOKIE, accessToken, {
    ...baseCookieOpts,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...baseCookieOpts,
    maxAge: REFRESH_MS,
  });
}

export function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, baseCookieOpts);
  res.clearCookie(REFRESH_COOKIE, baseCookieOpts);
}
