import { learningController } from '../controllers/learning.controller.js';
import { learningGoalIdSchema, learningGoalListSchema, createLearningGoalSchema, updateLearningGoalSchema } from '../validators/learning.validators.js';
import { createResourceRouter } from './resource.routes.js';

export const createLearningRouter = (config) => createResourceRouter({
  config,
  controller: learningController,
  schemas: { id: learningGoalIdSchema, list: learningGoalListSchema, create: createLearningGoalSchema, update: updateLearningGoalSchema }
});
