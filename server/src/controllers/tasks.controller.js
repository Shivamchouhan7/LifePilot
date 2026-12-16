import { createResourceController } from './resource.controller.js';
import { tasksService } from '../services/tasks.service.js';

export const tasksController = createResourceController(tasksService);
