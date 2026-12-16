import { createStorageService } from './storageService';
import { createApiService, toDateOnly } from './apiService';
import { USE_MOCK } from './http';

const baseService = createStorageService('learning');
const apiService = createApiService('/learning-goals');

function computeProgress(lessons = []) {
  if (!lessons.length) return 0;
  const doneCount = lessons.filter((l) => l.done).length;
  return Math.round((doneCount / lessons.length) * 100);
}

export const learningService = {
  async getAll(params) {
    if (!USE_MOCK) return apiService.getAll(params);
    const items = await baseService.getAll(params);
    return items.map((item) => ({
      ...item,
      progress: computeProgress(item.lessons),
    }));
  },

  async getById(id) {
    if (!USE_MOCK) return apiService.getById(id);
    const item = await baseService.getById(id);
    return {
      ...item,
      progress: computeProgress(item.lessons),
    };
  },

  async create(payload) {
    if (!USE_MOCK) {
      const fields = { ...payload };
      delete fields.progress;
      return apiService.create({
        ...fields,
        nextRevisionDate: fields.nextRevisionDate
          ? toDateOnly(fields.nextRevisionDate)
          : null,
      });
    }
    const cleanPayload = { ...payload };
    delete cleanPayload.progress;
    const goal = {
      skill: cleanPayload.skill,
      category: cleanPayload.category || 'Engineering',
      topics: cleanPayload.topics || [],
      lessons: cleanPayload.lessons || [],
      resources: cleanPayload.resources || [],
      nextRevisionDate: cleanPayload.nextRevisionDate || null,
    };
    const created = await baseService.create(goal);
    return { ...created, progress: computeProgress(created.lessons) };
  },

  async update(id, payload) {
    if (!USE_MOCK) {
      const fields = { ...payload };
      if (Object.hasOwn(fields, 'nextRevisionDate')) {
        fields.nextRevisionDate = fields.nextRevisionDate
          ? toDateOnly(fields.nextRevisionDate)
          : null;
      }
      delete fields.progress;
      return apiService.update(id, fields);
    }
    const cleanPayload = { ...payload };
    delete cleanPayload.progress;
    const updated = await baseService.update(id, cleanPayload);
    return { ...updated, progress: computeProgress(updated.lessons) };
  },

  async remove(id) {
    return USE_MOCK ? baseService.remove(id) : apiService.remove(id);
  },
};
