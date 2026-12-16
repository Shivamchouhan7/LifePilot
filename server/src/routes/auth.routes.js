import { Router } from 'express';
import { createAuthController } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { createAuthRateLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  changePasswordSchema,
  emptyBodySchema,
  loginSchema,
  registerSchema
} from '../validators/auth.validators.js';

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export function createAuthRouter(config) {
  const router = Router();
  const controller = createAuthController(config);
  const protect = requireAuth(config);
  const noBody = validate({ body: emptyBodySchema });

  router.use(createAuthRateLimiter());
  router.post('/register', validate({ body: registerSchema }), asyncRoute(controller.register));
  router.post('/login', validate({ body: loginSchema }), asyncRoute(controller.login));
  router.post('/refresh', noBody, asyncRoute(controller.refresh));
  router.post('/logout', protect, noBody, asyncRoute(controller.logout));
  router.get('/me', protect, noBody, controller.me);
  router.patch(
    '/password',
    protect,
    validate({ body: changePasswordSchema }),
    asyncRoute(controller.changePassword)
  );
  return router;
}
