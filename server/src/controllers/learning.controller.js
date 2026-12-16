import { createResourceController } from './resource.controller.js';
import { learningService } from '../services/learning.service.js';

export const learningController = createResourceController(learningService);
