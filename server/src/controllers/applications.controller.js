import { createResourceController } from './resource.controller.js';
import { applicationsService } from '../services/applications.service.js';

export const applicationsController = createResourceController(applicationsService);
