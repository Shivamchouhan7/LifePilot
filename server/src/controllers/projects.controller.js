import { createResourceController } from './resource.controller.js';
import { projectsService } from '../services/projects.service.js';

export const projectsController = createResourceController(projectsService);
