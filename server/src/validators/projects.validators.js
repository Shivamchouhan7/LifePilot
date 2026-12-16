import { z } from 'zod';
import { dateOnly, httpUrl, listQuerySchema, nullableDateOnly, objectId, requirePatchFields } from './common.validators.js';

const milestone = z.strictObject({
  id: z.string().min(1).max(64).optional(),
  title: z.string().trim().min(1).max(150),
  done: z.boolean().optional(),
  dueDate: nullableDateOnly.optional()
});

const projectFields = {
  name: z.string().trim().min(1).max(100),
  description: z.string().max(1000),
  techStack: z.array(z.string().trim().min(1).max(80)).max(30),
  repoUrl: httpUrl,
  liveUrl: httpUrl,
  status: z.enum(['planning', 'active', 'paused', 'completed']),
  startDate: dateOnly,
  targetDate: nullableDateOnly,
  milestones: z.array(milestone).max(50),
  notes: z.string().max(2000)
};

export const createProjectSchema = z.strictObject(projectFields)
  .partial({ description: true, techStack: true, repoUrl: true, liveUrl: true, status: true, startDate: true, targetDate: true, milestones: true, notes: true });
export const updateProjectSchema = requirePatchFields(z.strictObject(projectFields).partial());
export const projectIdSchema = z.strictObject({ id: objectId });
export const projectListSchema = listQuerySchema({
  filters: { status: z.enum(['planning', 'active', 'paused', 'completed']).optional() },
  sortFields: ['name', 'status', 'startDate', 'targetDate']
});
