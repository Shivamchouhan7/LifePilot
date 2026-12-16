import { z } from 'zod';

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid resource id.');

export const dateOnly = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}, 'Expected a valid YYYY-MM-DD date.');

export const nullableDateOnly = dateOnly.nullable();

export const dateTime = z.string().refine(
  (value) => /^\d{4}-\d{2}-\d{2}T.+(?:Z|[+-]\d{2}:\d{2})$/.test(value)
    && !Number.isNaN(new Date(value).getTime()),
  'Expected an ISO-8601 datetime with a timezone.'
);

export const nullableDateTime = dateTime.nullable();

export const httpUrl = z.string().trim().max(2048).refine((value) => {
  if (!value) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}, 'Expected an absolute HTTP or HTTPS URL.');

export function listQuerySchema({ filters = {}, sortFields = [], includeSearch = true } = {}) {
  return z.strictObject({
    ...(includeSearch ? { q: z.string().trim().max(120).optional() } : {}),
    ...filters,
    ...(sortFields.length ? { sort: z.enum(sortFields).optional() } : {}),
    ...(sortFields.length ? { direction: z.enum(['asc', 'desc']).optional() } : {}),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(500).default(100)
  });
}

export function requirePatchFields(schema) {
  return schema.superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({ code: 'custom', message: 'At least one field is required.' });
    }
  });
}
