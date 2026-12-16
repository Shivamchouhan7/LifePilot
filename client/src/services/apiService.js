import { http } from './http';

function responseData(response) {
  return response.data.data;
}

export function createApiService(path) {
  return {
    async getAll(params = {}) {
      const response = await http.get(path, {
        params: { limit: 500, ...params },
      });
      const { data, meta } = response.data;
      if (meta?.total > data.length) {
        console.warn(`${path} returned ${data.length} of ${meta.total} records.`);
      }
      return data;
    },

    async getById(id) {
      return responseData(await http.get(`${path}/${encodeURIComponent(id)}`));
    },

    async create(payload) {
      return responseData(await http.post(path, payload));
    },

    async update(id, payload) {
      return responseData(await http.patch(`${path}/${encodeURIComponent(id)}`, payload));
    },

    async remove(id) {
      await http.delete(`${path}/${encodeURIComponent(id)}`);
      return { success: true, id };
    },
  };
}

export function toDateOnly(value) {
  if (value === null || value === undefined || value === '') return value;
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error('A valid date is required.');
  return date.toISOString().slice(0, 10);
}
