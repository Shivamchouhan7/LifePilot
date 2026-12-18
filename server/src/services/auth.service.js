import bcrypt from 'bcryptjs';
import { RefreshToken } from '../models/RefreshToken.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import {
  createAccessToken,
  createRefreshToken,
  hashRefreshToken,
  REFRESH_TOKEN_TTL_MS
} from '../utils/tokens.js';

const PASSWORD_COST = 12;

function toPublicUser(user) {
  return { id: user.id ?? user._id.toString(), name: user.name, email: user.email };
}

async function issueRefreshToken(userId, rawToken) {
  const value = rawToken ?? createRefreshToken();
  await RefreshToken.create({
    userId,
    tokenHash: hashRefreshToken(value),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
  });
  return value;
}

function issueAccessToken(user, config) {
  return createAccessToken(user._id, config.jwtAccessSecret);
}

function session(user, accessToken, refreshToken) {
  return { user: toPublicUser(user), accessToken, refreshToken };
}

export function createAuthService(config) {
  async function register({ name, email, password }) {
    if (!config.allowRegistration) {
      throw new AppError(403, 'FORBIDDEN', 'Registration is disabled.');
    }
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, PASSWORD_COST)
    });
    const refreshToken = await issueRefreshToken(user._id);
    return session(user, issueAccessToken(user, config), refreshToken);
  }

  async function login({ email, password }) {
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    const matches = user && await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new AppError(401, 'UNAUTHENTICATED', 'Invalid email or password.');
    }
    const refreshToken = await issueRefreshToken(user._id);
    return session(user, issueAccessToken(user, config), refreshToken);
  }

  async function refresh(rawToken) {
    if (!rawToken) throw new AppError(401, 'UNAUTHENTICATED', 'Invalid refresh token.');
    const tokenHash = hashRefreshToken(rawToken);
    const now = new Date();
    const current = await RefreshToken.findOneAndUpdate(
      { tokenHash, revokedAt: null, expiresAt: { $gt: now } },
      { $set: { revokedAt: now } },
      { returnDocument: 'after' }
    );

    if (!current) {
      const previous = await RefreshToken.findOne({ tokenHash });
      if (previous?.revokedAt) {
        await RefreshToken.updateMany(
          { userId: previous.userId, revokedAt: null },
          { $set: { revokedAt: now } }
        );
      }
      throw new AppError(401, 'UNAUTHENTICATED', 'Invalid refresh token.');
    }

    const user = await User.findById(current.userId);
    if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Invalid refresh token.');
    const nextRefreshToken = await issueRefreshToken(user._id);
    return session(user, issueAccessToken(user, config), nextRefreshToken);
  }

  async function logout(userId, rawToken) {
    if (!rawToken) return;
    await RefreshToken.updateOne(
      { userId, tokenHash: hashRefreshToken(rawToken), revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
  }

  async function changePassword(userId, { currentPassword, newPassword }) {
    const user = await User.findById(userId).select('+passwordHash');
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Current password is incorrect.');
    }
    user.passwordHash = await bcrypt.hash(newPassword, PASSWORD_COST);
    await user.save();
    await RefreshToken.updateMany(
      { userId: user._id, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    const refreshToken = await issueRefreshToken(user._id);
    return session(user, issueAccessToken(user, config), refreshToken);
  }

  return { register, login, refresh, logout, changePassword };
}
