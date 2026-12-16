import { tasksController } from '../controllers/tasks.controller.js';
import { taskIdSchema, taskListSchema, createTaskSchema, updateTaskSchema } from '../validators/tasks.validators.js';
import { createResourceRouter } from './resource.routes.js';

export const createTasksRouter = (config) => createResourceRouter({
  config,
  controller: tasksController,
  schemas: { id: taskIdSchema, list: taskListSchema, create: createTaskSchema, update: updateTaskSchema }
});
