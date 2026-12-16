import { z } from 'zod';
import { listQuerySchema, nullableDateTime, objectId, requirePatchFields } from './common.validators.js';

const taskFields = {
  title: z.string().trim().min(1).max(120),
  description: z.string().max(2000),
  priority: z.enum(['high', 'medium', 'low']),
  status: z.enum(['todo', 'in_progress', 'completed']),
  dueAt: nullableDateTime,
  category: z.string().max(80),
  tags: z.array(z.string().trim().min(1).max(80)).max(10),
  recurring: z.enum(['daily', 'weekly', 'monthly']).nullable(),
  projectId: z.string().max(64).nullable(),
  reminderMinutes: z.number().int().min(0).nullable()
};

export const createTaskSchema = z.strictObject(taskFields)
  .partial({ description: true, priority: true, status: true, dueAt: true, category: true, tags: true, recurring: true, projectId: true, reminderMinutes: true })
  .superRefine((task, context) => {
    if (task.recurring && !task.dueAt) {
      context.addIssue({ code: 'custom', path: ['dueAt'], message: 'A due date and time are required for recurring tasks.' });
    }
  });

export const updateTaskSchema = requirePatchFields(z.strictObject(taskFields).partial());

export const taskIdSchema = z.strictObject({ id: objectId });

export const taskListSchema = listQuerySchema({
  filters: {
    section: z.enum(['all', 'overdue', 'today', 'upcoming', 'completed']).optional(),
    priority: z.enum(['high', 'medium', 'low']).optional(),
    status: z.enum(['todo', 'in_progress', 'completed']).optional(),
    category: z.string().max(80).optional(),
    tag: z.string().max(80).optional()
  },
  sortFields: ['dueAt', 'priority']
});
