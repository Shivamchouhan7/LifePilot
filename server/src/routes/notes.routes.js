import { notesController } from '../controllers/notes.controller.js';
import { noteIdSchema, noteListSchema, createNoteSchema, updateNoteSchema } from '../validators/notes.validators.js';
import { createResourceRouter } from './resource.routes.js';

export const createNotesRouter = (config) => createResourceRouter({
  config,
  controller: notesController,
  schemas: { id: noteIdSchema, list: noteListSchema, create: createNoteSchema, update: updateNoteSchema }
});
