import { createStorageService } from './storageService';
import { createApiService } from './apiService';
import { USE_MOCK } from './http';

const baseService = createStorageService('notes');
const apiService = createApiService('/notes');

export const noteService = {
  async getAll(params) {
    return USE_MOCK ? baseService.getAll(params) : apiService.getAll(params);
  },

  async getById(id) {
    return USE_MOCK ? baseService.getById(id) : apiService.getById(id);
  },

  async create(payload) {
    if (!USE_MOCK) return apiService.create(payload);
    const note = {
      title: payload.title,
      body: payload.body || '',
      category: payload.category || 'General',
      tags: payload.tags || [],
      pinned: !!payload.pinned,
      type: payload.type || 'note',
      url: payload.url || '',
    };
    return baseService.create(note);
  },

  async update(id, payload) {
    return USE_MOCK ? baseService.update(id, payload) : apiService.update(id, payload);
  },

  async remove(id) {
    return USE_MOCK ? baseService.remove(id) : apiService.remove(id);
  },
};
