import { Router } from 'express';
import { calendarController } from '../controllers/calendar.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncRoute } from '../utils/asyncRoute.js';
import { calendarRangeSchema } from '../validators/calendar.validators.js';

export function createCalendarRouter(config) {
  const router = Router();
  router.use(requireAuth(config));
  router.get('/events', validate({ query: calendarRangeSchema }), asyncRoute(calendarController.list));
  return router;
}
