import * as authService from '../services/authService.js';
import { setAuthCookies, clearAuthCookies, REFRESH_COOKIE } from '../utils/tokens.js';

function ctxFrom(req) {
  return { userAgent: req.headers['user-agent'] ?? '', ip: req.ip };
}

export async function register(req, res) {
  const { user, tokens } = await authService.register(req.body, ctxFrom(req));
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  res.status(201).json({ user: user.toJSON() });
}

export async function login(req, res) {
  const { user, tokens } = await authService.login(req.body, ctxFrom(req));
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  res.json({ user: user.toJSON() });
}

export async function googleLogin(req, res) {
  const { user, tokens } = await authService.loginWithGoogle(req.body.credential, ctxFrom(req));
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  res.json({ user: user.toJSON() });
}

export async function refresh(req, res) {
  const { user, tokens } = await authService.refresh(req.cookies?.[REFRESH_COOKIE], ctxFrom(req));
  setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
  res.json({ user: user.toJSON() });
}

export async function logout(req, res) {
  await authService.logout(req.cookies?.[REFRESH_COOKIE]);
  clearAuthCookies(res);
  res.status(204).end();
}

export async function me(req, res) {
  const user = await authService.getUserById(req.user.id);
  res.json({ user: user.toJSON() });
}

export async function updateMe(req, res) {
  const user = await authService.updateProfile(req.user.id, req.body);
  res.json({ user: user.toJSON() });
}

export async function changePassword(req, res) {
  await authService.changePassword(req.user.id, req.body);
  res.status(204).end();
}
