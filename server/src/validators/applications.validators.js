import { z } from 'zod';
import { applicationStatuses } from '../models/Application.js';
import { dateOnly, httpUrl, listQuerySchema, nullableDateOnly, nullableDateTime, objectId, requirePatchFields } from './common.validators.js';

const applicationFields = {
  company: z.string().trim().min(1).max(150),
  jobTitle: z.string().trim().min(1).max(150),
  jobType: z.enum(['internship', 'full_time', 'part_time']),
  source: z.string().trim().min(1).max(100),
  url: httpUrl,
  appliedDate: dateOnly,
  status: z.enum(applicationStatuses),
  recruiterName: z.string().max(100),
  recruiterEmail: z.string().trim().max(254).refine((value) => !value || z.email().safeParse(value).success),
  description: z.string().max(5000),
  skills: z.array(z.string().trim().min(1).max(100)).max(20),
  salary: z.string().max(150),
  location: z.string().max(150),
  followUpDate: nullableDateOnly,
  interviewAt: nullableDateTime,
  assessmentAt: nullableDateTime,
  notes: z.string().max(5000)
};

const createFields = z.strictObject(applicationFields)
  .partial({
    jobType: true, source: true, url: true, appliedDate: true, status: true,
    recruiterName: true, recruiterEmail: true, description: true, skills: true,
    salary: true, location: true, followUpDate: true, interviewAt: true,
    assessmentAt: true, notes: true
  });

function validateApplicationDates(application, context) {
  const status = application.status || 'interested';
  if (['interview', 'hr_round'].includes(status) && !application.interviewAt) {
    context.addIssue({ code: 'custom', path: ['interviewAt'], message: 'An interview date and time are required for this status.' });
  }
  if (application.appliedDate) {
    const appliedDay = new Date(`${application.appliedDate}T00:00:00.000Z`).getTime();
    for (const field of ['interviewAt', 'assessmentAt']) {
      const value = application[field];
      if (value && new Date(value).getTime() < appliedDay) {
        context.addIssue({ code: 'custom', path: [field], message: 'This date cannot be before the application date.' });
      }
    }
  }
}

export const createApplicationSchema = createFields.superRefine(validateApplicationDates);
export const updateApplicationSchema = requirePatchFields(
  z.strictObject({ ...applicationFields, statusNote: z.string().max(500) }).partial()
).superRefine((application, context) => {
  validateApplicationDates(application, context);
  if (application.statusNote !== undefined && application.status === undefined) {
    context.addIssue({ code: 'custom', path: ['statusNote'], message: 'A status note requires a status update.' });
  }
});
export const applicationIdSchema = z.strictObject({ id: objectId });
export const applicationListSchema = listQuerySchema({
  filters: {
    company: z.string().max(150).optional(),
    status: z.enum(applicationStatuses).optional(),
    jobType: z.enum(['internship', 'full_time', 'part_time']).optional(),
    source: z.string().max(100).optional()
  },
  sortFields: ['company', 'jobTitle', 'status', 'appliedDate', 'interviewAt', 'followUpDate']
});
