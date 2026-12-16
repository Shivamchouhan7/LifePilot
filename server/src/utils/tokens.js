import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';

export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function createAccessToken(userId, secret) {
  return jwt.sign({ sub: userId.toString() }, secret, { expiresIn: '15m' });
}

export function verifyAccessToken(token, secret) {
  return jwt.verify(token, secret);
}

export function createRefreshToken() {
  return randomBytes(32).toString('base64url');
}

export function hashRefreshToken(token) {
  return createHash('sha256').update(token).digest('hex');
}
