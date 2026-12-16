import { AppError } from '../utils/AppError.js';

export function notFound(_req, _res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Route not found.'));
}

export function errorHandler(error, _req, res, _next) {
  void _next;
  if (res.headersSent) return;

  if (error?.code === 11000) {
    return res.status(409).json({
      error: { code: 'CONFLICT', message: 'An account with that email already exists.' }
    });
  }

  const appError = error instanceof AppError
    ? error
    : new AppError(500, 'INTERNAL', 'Internal server error.');
  const response = {
    error: {
      code: appError.code,
      message: appError.message
    }
  };
  if (appError.details) response.error.details = appError.details;
  res.status(appError.status).json(response);
}
