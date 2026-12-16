import { AppError } from './AppError.js';

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildListFilter(userId, query, { searchFields = [], filters = [] } = {}) {
  const filter = { userId };
  for (const field of filters) {
    if (query[field] !== undefined) filter[field] = query[field];
  }
  if (query.q && searchFields.length) {
    const expression = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = searchFields.map((field) => ({ [field]: expression }));
  }
  return filter;
}

export async function listPage(Model, filter, query, {
  defaultSort = { createdAt: -1 },
  allowedSorts = {}
} = {}) {
  const page = query.page || 1;
  const limit = query.limit || 100;
  if (limit > 500) throw new AppError(400, 'VALIDATION_ERROR', 'Limit cannot exceed 500.');
  const sortField = query.sort && allowedSorts[query.sort];
  const sort = sortField ? { [sortField]: query.direction === 'asc' ? 1 : -1, _id: 1 } : defaultSort;
  const [items, total] = await Promise.all([
    Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Model.countDocuments(filter)
  ]);
  return { items, meta: { page, limit, total } };
}

export async function findOwned(Model, userId, id) {
  const item = await Model.findOne({ _id: id, userId });
  if (!item) throw new AppError(404, 'NOT_FOUND', 'Resource not found.');
  return item;
}

export async function deleteOwned(Model, userId, id) {
  const result = await Model.deleteOne({ _id: id, userId });
  if (!result.deletedCount) throw new AppError(404, 'NOT_FOUND', 'Resource not found.');
}
