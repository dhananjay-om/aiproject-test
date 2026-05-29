import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { AppError } from '../utils/AppError.js';
import { env, isGoogleConfigured } from '../config/env.js';
import {
  signAccessToken,
  generateRefreshToken,
  hashToken,
  compareToken,
  refreshExpiryDate,
} from '../utils/tokens.js';

const googleClient = isGoogleConfigured ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

async function issueTokens(user, { userAgent, ip } = {}) {
  const accessToken = signAccessToken(user);
  const rawRefresh = generateRefreshToken();
  const tokenHash = await hashToken(rawRefresh);

  await RefreshToken.create({
    userId: user._id,
    tokenHash,
    expiresAt: refreshExpiryDate(),
    userAgent: userAgent ?? '',
    ip: ip ?? '',
  });

  return { accessToken, refreshToken: rawRefresh };
}

export async function register({ name, email, password }, ctx) {
  const existing = await User.findOne({ email });
  if (existing) throw AppError.conflict('An account with that email already exists', 'EMAIL_TAKEN');

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash, role: 'admin' });

  const tokens = await issueTokens(user, ctx);
  return { user, tokens };
}

export async function login({ email, password }, ctx) {
  const user = await User.findOne({ email });
  if (!user) throw AppError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');

  const ok = await user.comparePassword(password);
  if (!ok) throw AppError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueTokens(user, ctx);
  return { user, tokens };
}

/**
 * Verify a Google ID token (issued by Google Identity Services on the client),
 * then find-or-create the matching user and issue our own session cookies.
 * Links to an existing local account when the verified email already exists.
 */
export async function loginWithGoogle(idToken, ctx) {
  if (!googleClient) {
    throw AppError.badRequest('Google login is not configured on the server', 'GOOGLE_DISABLED');
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw AppError.unauthorized('Invalid Google credential', 'INVALID_GOOGLE_TOKEN');
  }

  if (!payload?.email_verified || !payload.email) {
    throw AppError.unauthorized('Google account has no verified email', 'GOOGLE_EMAIL_UNVERIFIED');
  }

  const googleId = payload.sub;
  const email = payload.email.toLowerCase();
  const name = payload.name || email.split('@')[0];
  const picture = payload.picture || null;

  // Prefer an existing Google-linked account, else link by verified email, else create.
  let user = await User.findOne({ googleId });
  if (!user) {
    user = await User.findOne({ email });
    if (user) {
      user.googleId = googleId;
      if (!user.avatarUrl && picture) user.avatarUrl = picture;
    } else {
      user = new User({ name, email, googleId, avatarUrl: picture, provider: 'google', role: 'admin' });
    }
  }

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueTokens(user, ctx);
  return { user, tokens };
}

/**
 * Rotate a refresh token: validate the presented raw token against stored
 * (non-revoked, unexpired) hashes, revoke the matched one, and issue a new pair.
 */
export async function refresh(rawRefresh, ctx) {
  if (!rawRefresh) throw AppError.unauthorized('Missing refresh token', 'NO_REFRESH');

  const candidates = await RefreshToken.find({
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .sort({ createdAt: -1 })
    .limit(200);

  let matched = null;
  for (const token of candidates) {
    if (await compareToken(rawRefresh, token.tokenHash)) {
      matched = token;
      break;
    }
  }

  if (!matched) throw AppError.unauthorized('Invalid refresh token', 'INVALID_REFRESH');

  const user = await User.findById(matched.userId);
  if (!user) throw AppError.unauthorized('Account no longer exists', 'NO_USER');

  const newAccess = signAccessToken(user);
  const newRaw = generateRefreshToken();
  const newHash = await hashToken(newRaw);

  matched.revokedAt = new Date();
  matched.replacedByTokenHash = newHash;
  await matched.save();

  await RefreshToken.create({
    userId: user._id,
    tokenHash: newHash,
    expiresAt: refreshExpiryDate(),
    userAgent: ctx?.userAgent ?? '',
    ip: ctx?.ip ?? '',
  });

  return { user, tokens: { accessToken: newAccess, refreshToken: newRaw } };
}

export async function logout(rawRefresh) {
  if (!rawRefresh) return;
  const candidates = await RefreshToken.find({ revokedAt: null }).sort({ createdAt: -1 }).limit(200);
  for (const token of candidates) {
    if (await compareToken(rawRefresh, token.tokenHash)) {
      token.revokedAt = new Date();
      await token.save();
      break;
    }
  }
}

export async function getUserById(id) {
  const user = await User.findById(id);
  if (!user) throw AppError.notFound('User not found');
  return user;
}

export async function updateProfile(id, { name, avatarUrl }) {
  const user = await getUserById(id);
  if (name !== undefined) user.name = name;
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
  await user.save();
  return user;
}

export async function changePassword(id, { currentPassword, newPassword }) {
  const user = await getUserById(id);
  const ok = await user.comparePassword(currentPassword);
  if (!ok) throw AppError.badRequest('Current password is incorrect', 'WRONG_PASSWORD');
  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();
}
