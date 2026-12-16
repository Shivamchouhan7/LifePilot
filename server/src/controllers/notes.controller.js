import { createResourceController } from './resource.controller.js';
import { notesService } from '../services/notes.service.js';

export const notesController = createResourceController(notesService);
