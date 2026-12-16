import { createResourceController } from './resource.controller.js';
import { eventsService } from '../services/events.service.js';

export const eventsController = createResourceController(eventsService);
