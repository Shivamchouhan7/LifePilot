import { projectsController } from '../controllers/projects.controller.js';
import { projectIdSchema, projectListSchema, createProjectSchema, updateProjectSchema } from '../validators/projects.validators.js';
import { createResourceRouter } from './resource.routes.js';

export const createProjectsRouter = (config) => createResourceRouter({
  config,
  controller: projectsController,
  schemas: { id: projectIdSchema, list: projectListSchema, create: createProjectSchema, update: updateProjectSchema }
});
