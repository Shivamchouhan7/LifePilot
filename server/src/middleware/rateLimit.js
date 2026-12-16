import rateLimit from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

function createLimiter(max, message) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler(_req, _res, next) {
      next(new AppError(429, 'RATE_LIMITED', message));
    }
  });
}

export const createAuthRateLimiter = () => createLimiter(10, 'Too many authentication requests.');
export const createApiRateLimiter = () => createLimiter(300, 'Too many API requests.');
