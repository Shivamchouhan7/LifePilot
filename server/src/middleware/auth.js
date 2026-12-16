import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { verifyAccessToken } from '../utils/tokens.js';

export function requireAuth(config) {
  return async (req, _res, next) => {
    const authorization = req.get('authorization') ?? '';
    const match = /^Bearer\s+([^\s]+)$/i.exec(authorization);
    if (!match) return next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));

    let payload;
    try {
      payload = verifyAccessToken(match[1], config.jwtAccessSecret);
    } catch {
      return next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
    }
    if (!payload || typeof payload === 'string' || typeof payload.sub !== 'string') {
      return next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
    }

    try {
      const user = await User.findById(payload.sub);
      if (!user) return next(new AppError(401, 'UNAUTHENTICATED', 'Authentication required.'));
      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
}
