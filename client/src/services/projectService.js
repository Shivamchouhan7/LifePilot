import { createStorageService } from './storageService';
import { createApiService, toDateOnly } from './apiService';
import { USE_MOCK } from './http';

const baseService = createStorageService('projects');
const apiService = createApiService('/projects');

function apiPayload(payload) {
  const fields = { ...payload };
  for (const field of ['startDate', 'targetDate']) {
    if (Object.hasOwn(fields, field)) {
      fields[field] = fields[field] ? toDateOnly(fields[field]) : null;
    }
  }
  if (Array.isArray(fields.milestones)) {
    fields.milestones = fields.milestones.map((milestone) => ({
      ...milestone,
      dueDate: milestone.dueDate ? toDateOnly(milestone.dueDate) : null,
    }));
  }
  return fields;
}

export const projectService = {
  async getAll(params) {
    return USE_MOCK ? baseService.getAll(params) : apiService.getAll(params);
  },

  async getById(id) {
    return USE_MOCK ? baseService.getById(id) : apiService.getById(id);
  },

  async create(payload) {
    if (!USE_MOCK) return apiService.create(apiPayload(payload));
    const project = {
      name: payload.name,
      description: payload.description || '',
      techStack: payload.techStack || [],
      repoUrl: payload.repoUrl || '',
      liveUrl: payload.liveUrl || '',
      status: payload.status || 'active',
      startDate: payload.startDate || new Date().toISOString(),
      targetDate: payload.targetDate || null,
      milestones: payload.milestones || [],
      notes: payload.notes || '',
    };
    return baseService.create(project);
  },

  async update(id, payload) {
    return USE_MOCK
      ? baseService.update(id, payload)
      : apiService.update(id, apiPayload(payload));
  },

  async remove(id) {
    return USE_MOCK ? baseService.remove(id) : apiService.remove(id);
  },
};
