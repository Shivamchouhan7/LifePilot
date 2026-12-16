import { Router } from 'express';
import { settingsController } from '../controllers/settings.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { updateSettingsSchema } from '../validators/settings.validators.js';

export function createSettingsRouter(config) {
  const router = Router();
  router.use(requireAuth(config));
  router.get('/', validate(), asyncRoute(settingsController.get));
  router.patch('/', validate({ body: updateSettingsSchema }), asyncRoute(settingsController.update));
  return router;
}
