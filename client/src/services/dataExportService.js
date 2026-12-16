import { http, USE_MOCK } from './http';
import { storage } from '../utils/storage';

const API_ENTITIES = {
  tasks: '/tasks',
  applications: '/applications',
  learning: '/learning-goals',
  projects: '/projects',
  notes: '/notes',
  events: '/events',
};

async function getAllPages(path) {
  const items = [];
  let page = 1;
  let total = 0;
  do {
    const response = await http.get(path, { params: { page, limit: 500 } });
    const { data, meta } = response.data;
    items.push(...data);
    total = meta.total;
    if (data.length === 0 && items.length < total) {
      throw new Error(`Could not export all records from ${path}.`);
    }
    page += 1;
  } while (items.length < total);
  return items;
}

export async function exportWorkspaceData() {
  if (USE_MOCK) {
    return Object.fromEntries(
      ['tasks', 'applications', 'learning', 'projects', 'notes', 'events', 'settings']
        .map((entity) => [entity, storage.get(entity, [])])
    );
  }

  const entities = Object.entries(API_ENTITIES);
  const [records, settingsResponse] = await Promise.all([
    Promise.all(entities.map(([, path]) => getAllPages(path))),
    http.get('/settings'),
  ]);
  return {
    ...Object.fromEntries(entities.map(([name], index) => [name, records[index]])),
    settings: [settingsResponse.data.data],
  };
}
