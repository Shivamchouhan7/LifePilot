import { Project } from '../models/Project.js';
import { dateOnly, toPlainDocument } from '../utils/schemaOptions.js';
import { buildListFilter, deleteOwned, findOwned, listPage } from '../utils/pagination.js';

const options = {
  searchFields: ['name', 'description', 'techStack'],
  filters: ['status'],
  defaultSort: { updatedAt: -1, _id: 1 },
  allowedSorts: { name: 'name', status: 'status', startDate: 'startDate', targetDate: 'targetDate' }
};

function serialize(project) {
  const result = toPlainDocument(project);
  result.startDate = dateOnly(result.startDate);
  result.targetDate = dateOnly(result.targetDate);
  result.milestones = result.milestones.map((milestone) => ({
    ...milestone,
    dueDate: dateOnly(milestone.dueDate)
  }));
  result.progress = result.milestones.length
    ? Math.round((result.milestones.filter((milestone) => milestone.done).length / result.milestones.length) * 100)
    : 0;
  return result;
}

export const projectsService = {
  async list(userId, query) {
    const result = await listPage(Project, buildListFilter(userId, query, options), query, options);
    return { items: result.items.map(serialize), meta: result.meta };
  },
  async get(userId, id) {
    return serialize(await findOwned(Project, userId, id));
  },
  async create(userId, payload) {
    const project = await Project.create({ ...payload, userId });
    return serialize(project);
  },
  async update(userId, id, payload) {
    const project = await Project.findOneAndUpdate(
      { _id: id, userId },
      { $set: payload },
      { returnDocument: 'after', runValidators: true }
    );
    if (!project) await findOwned(Project, userId, id);
    return serialize(project);
  },
  async remove(userId, id) {
    await deleteOwned(Project, userId, id);
  }
};
