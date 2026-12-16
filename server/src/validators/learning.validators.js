import { z } from 'zod';
import { listQuerySchema, nullableDateOnly, objectId, requirePatchFields } from './common.validators.js';

const topic = z.strictObject({
  id: z.string().min(1).max(64).optional(),
  name: z.string().trim().min(1).max(150),
  done: z.boolean().optional()
});
const lesson = z.strictObject({
  id: z.string().min(1).max(64).optional(),
  title: z.string().trim().min(1).max(200),
  done: z.boolean().optional()
});
const resource = z.strictObject({
  title: z.string().trim().min(1).max(150),
  url: z.string().trim().min(1).max(2048)
});

const learningFields = {
  skill: z.string().trim().min(1).max(100),
  category: z.string().max(50),
  topics: z.array(topic).max(100),
  lessons: z.array(lesson).max(200),
  resources: z.array(resource).max(50),
  nextRevisionDate: nullableDateOnly
};

export const createLearningGoalSchema = z.strictObject(learningFields)
  .partial({ category: true, topics: true, lessons: true, resources: true, nextRevisionDate: true });
export const updateLearningGoalSchema = requirePatchFields(z.strictObject(learningFields).partial());
export const learningGoalIdSchema = z.strictObject({ id: objectId });
export const learningGoalListSchema = listQuerySchema({
  filters: { category: z.string().max(50).optional() },
  sortFields: ['skill', 'category', 'nextRevisionDate']
});
