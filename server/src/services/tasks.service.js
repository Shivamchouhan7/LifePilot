import { Settings } from '../models/Settings.js';
import { Task } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { toPlainDocument } from '../utils/schemaOptions.js';
import { buildListFilter, deleteOwned, findOwned, listPage } from '../utils/pagination.js';
import { getNextDueDate } from '../utils/taskRecurrence.js';

const taskOptions = {
  searchFields: ['title', 'description', 'tags'],
  filters: ['priority', 'status', 'category'],
  defaultSort: { dueAt: 1, title: 1 },
  allowedSorts: { dueAt: 'dueAt', priority: 'priority' }
};

function serializeTask(task) {
  return toPlainDocument(task);
}

export const tasksService = {
  async list(userId, query) {
    const filter = buildListFilter(userId, query, taskOptions);
    if (query.tag) filter.tags = query.tag;
    const result = await listPage(Task, filter, query, taskOptions);
    return { items: result.items.map(serializeTask), meta: result.meta };
  },

  async get(userId, id) {
    return serializeTask(await findOwned(Task, userId, id));
  },

  async create(userId, payload) {
    let priority = payload.priority;
    if (!priority) {
      const settings = await Settings.findOne({ userId }).select('defaultTaskPriority');
      priority = settings?.defaultTaskPriority || 'medium';
    }
    const status = payload.status || 'todo';
    const task = await Task.create({
      ...payload,
      priority,
      status,
      completedAt: status === 'completed' ? new Date() : null,
      userId
    });
    return serializeTask(task);
  },

  async update(userId, id, payload) {
    const current = await findOwned(Task, userId, id);
    const desiredStatus = payload.status ?? current.status;
    if (desiredStatus === 'completed' && current.status !== 'completed') {
      const completedAt = new Date();
      const updated = await Task.findOneAndUpdate(
        { _id: id, userId, status: { $ne: 'completed' } },
        { $set: { ...payload, status: 'completed', completedAt } },
        { returnDocument: 'after', runValidators: true }
      );
      if (!updated) return serializeTask(await findOwned(Task, userId, id));
      const recurrence = Object.hasOwn(payload, 'recurring') ? payload.recurring : current.recurring;
      const dueAt = Object.hasOwn(payload, 'dueAt') ? payload.dueAt : current.dueAt;
      const nextDueAt = getNextDueDate(dueAt, recurrence);
      if (nextDueAt) {
        const recurrenceKey = `${current.id}:${completedAt.toISOString()}`;
        try {
          await Task.create({
            title: updated.title,
            description: updated.description,
            priority: updated.priority,
            status: 'todo',
            dueAt: nextDueAt,
            category: updated.category,
            tags: updated.tags,
            recurring: updated.recurring,
            projectId: updated.projectId,
            reminderMinutes: updated.reminderMinutes,
            recurrenceKey,
            userId
          });
        } catch (error) {
          if (error?.code !== 11000) throw error;
        }
      }
      return serializeTask(updated);
    }

    const update = { ...payload };
    if (desiredStatus !== 'completed') update.completedAt = null;
    const updated = await Task.findOneAndUpdate(
      { _id: id, userId },
      { $set: update },
      { returnDocument: 'after', runValidators: true }
    );
    if (!updated) throw new AppError(404, 'NOT_FOUND', 'Resource not found.');
    return serializeTask(updated);
  },

  async remove(userId, id) {
    await deleteOwned(Task, userId, id);
  }
};
