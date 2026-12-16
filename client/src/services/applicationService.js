import { createStorageService } from './storageService';
import { createApiService, toDateOnly } from './apiService';
import { USE_MOCK } from './http';

const baseService = createStorageService('applications');
const apiService = createApiService('/applications');
const updateQueues = new Map();

function apiPayload(payload) {
  const fields = { ...payload };
  delete fields.statusHistory;
  if (fields.appliedDate) fields.appliedDate = toDateOnly(fields.appliedDate);
  else delete fields.appliedDate;
  if (Object.hasOwn(fields, 'followUpDate')) {
    fields.followUpDate = fields.followUpDate ? toDateOnly(fields.followUpDate) : null;
  }
  for (const field of ['interviewAt', 'assessmentAt']) {
    if (Object.hasOwn(fields, field) && !fields[field]) fields[field] = null;
  }
  return fields;
}

export const applicationService = {
  async getAll(params) {
    return USE_MOCK ? baseService.getAll(params) : apiService.getAll(params);
  },

  async getById(id) {
    return USE_MOCK ? baseService.getById(id) : apiService.getById(id);
  },

  async create(payload) {
    if (!USE_MOCK) return apiService.create(apiPayload(payload));
    const now = new Date().toISOString();
    const initialStatus = payload.status || 'interested';
    const statusHistory = payload.statusHistory || [
      { status: initialStatus, at: now, note: 'Initial application entry' },
    ];

    return baseService.create({
      company: payload.company,
      jobTitle: payload.jobTitle,
      jobType: payload.jobType || 'full_time',
      source: payload.source || 'LinkedIn',
      url: payload.url || '',
      appliedDate: payload.appliedDate || now,
      status: initialStatus,
      recruiterName: payload.recruiterName || '',
      recruiterEmail: payload.recruiterEmail || '',
      description: payload.description || '',
      skills: payload.skills || [],
      salary: payload.salary || '',
      location: payload.location || '',
      followUpDate: payload.followUpDate || null,
      interviewAt: payload.interviewAt || null,
      assessmentAt: payload.assessmentAt || null,
      notes: payload.notes || '',
      statusHistory,
    });
  },

  async update(id, payload) {
    if (!USE_MOCK) return apiService.update(id, apiPayload(payload));
    const previous = updateQueues.get(id) || Promise.resolve();
    const operation = previous.catch(() => undefined).then(async () => {
      const existing = await baseService.getById(id);
      const { statusNote, ...applicationPayload } = payload;
      delete applicationPayload.statusHistory;
      const updatedPayload = { ...applicationPayload };

      if (payload.status && payload.status !== existing.status) {
        updatedPayload.statusHistory = [
          ...(existing.statusHistory || []),
          {
            status: payload.status,
            at: new Date().toISOString(),
            note: statusNote || `Status updated to ${payload.status}`,
          },
        ];
      }

      return baseService.update(id, updatedPayload);
    });
    updateQueues.set(id, operation);

    try {
      return await operation;
    } finally {
      if (updateQueues.get(id) === operation) updateQueues.delete(id);
    }
  },

  async remove(id) {
    return USE_MOCK ? baseService.remove(id) : apiService.remove(id);
  },
};
