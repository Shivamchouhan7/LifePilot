import { applicationsController } from '../controllers/applications.controller.js';
import { applicationIdSchema, applicationListSchema, createApplicationSchema, updateApplicationSchema } from '../validators/applications.validators.js';
import { createResourceRouter } from './resource.routes.js';

export const createApplicationsRouter = (config) => createResourceRouter({
  config,
  controller: applicationsController,
  schemas: { id: applicationIdSchema, list: applicationListSchema, create: createApplicationSchema, update: updateApplicationSchema }
});
