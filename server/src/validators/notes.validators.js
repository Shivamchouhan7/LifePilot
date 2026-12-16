import { z } from 'zod';
import { listQuerySchema, objectId, requirePatchFields } from './common.validators.js';

const noteFields = {
  title: z.string().trim().min(1).max(160),
  body: z.string().max(50000),
  category: z.string().max(60),
  tags: z.array(z.string().trim().min(1).max(80)).max(20),
  pinned: z.boolean(),
  type: z.enum(['note', 'link', 'interview_prep', 'resource']),
  url: z.string().trim().max(2048)
};

export const createNoteSchema = z.strictObject(noteFields)
  .partial({ body: true, category: true, tags: true, pinned: true, type: true, url: true });
export const updateNoteSchema = requirePatchFields(z.strictObject(noteFields).partial());
export const noteIdSchema = z.strictObject({ id: objectId });
export const noteListSchema = listQuerySchema({
  filters: {
    category: z.string().max(60).optional(),
    pinned: z.enum(['true', 'false']).transform((value) => value === 'true').optional()
  },
  sortFields: ['createdAt', 'updatedAt', 'title', 'pinned']
});
