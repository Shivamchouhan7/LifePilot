import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncRoute } from '../utils/asyncRoute.js';

export function createResourceRouter({ config, controller, schemas, includeList = true }) {
  const router = Router();
  router.use(requireAuth(config));

  if (includeList) {
    router.get('/', validate({ query: schemas.list }), asyncRoute(controller.list));
  }
  router.get('/:id', validate({ params: schemas.id }), asyncRoute(controller.get));
  router.post('/', validate({ body: schemas.create }), asyncRoute(controller.create));
  router.patch('/:id', validate({ params: schemas.id, body: schemas.update }), asyncRoute(controller.update));
  router.delete('/:id', validate({ params: schemas.id }), asyncRoute(controller.remove));
  return router;
}
