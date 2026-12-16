import { z } from 'zod';
import { dateTime, listQuerySchema, objectId, requirePatchFields } from './common.validators.js';

const eventFields = {
  title: z.string().trim().min(1).max(120),
  type: z.enum(['event-task', 'event-interview', 'event-assessment', 'event-followup', 'event-deadline']),
  start: dateTime,
  end: dateTime
};

function validateEventRange(event, context) {
  if (event.start && event.end && new Date(event.end) <= new Date(event.start)) {
    context.addIssue({ code: 'custom', path: ['end'], message: 'The end time must be later than the start time.' });
  }
}

export const createCalendarEventSchema = z.strictObject(eventFields)
  .partial({ type: true }).superRefine(validateEventRange);
export const updateCalendarEventSchema = requirePatchFields(z.strictObject(eventFields).partial())
  .superRefine(validateEventRange);
export const calendarEventIdSchema = z.strictObject({ id: objectId });

const rangeDate = dateTime;
export const calendarRangeSchema = z.strictObject({
  start: rangeDate,
  end: rangeDate
}).superRefine((range, context) => {
  const duration = new Date(range.end).getTime() - new Date(range.start).getTime();
  if (duration < 0 || duration > 366 * 24 * 60 * 60 * 1000) {
    context.addIssue({ code: 'custom', path: ['end'], message: 'Calendar range must be no more than 366 days.' });
  }
});

export const calendarEventListSchema = listQuerySchema({
  filters: { type: z.enum(eventFields.type.options).optional() },
  sortFields: ['title', 'type', 'start', 'end']
});
