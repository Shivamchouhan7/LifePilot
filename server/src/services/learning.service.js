import { LearningGoal } from '../models/LearningGoal.js';
import { dateOnly, toPlainDocument } from '../utils/schemaOptions.js';
import { buildListFilter, deleteOwned, findOwned, listPage } from '../utils/pagination.js';

const options = {
  searchFields: ['skill', 'category'],
  filters: ['category'],
  defaultSort: { skill: 1, _id: 1 },
  allowedSorts: { skill: 'skill', category: 'category', nextRevisionDate: 'nextRevisionDate' }
};

function serialize(goal) {
  const result = toPlainDocument(goal);
  result.nextRevisionDate = dateOnly(result.nextRevisionDate);
  result.progress = result.lessons.length
    ? Math.round((result.lessons.filter((lesson) => lesson.done).length / result.lessons.length) * 100)
    : 0;
  return result;
}

export const learningService = {
  async list(userId, query) {
    const result = await listPage(LearningGoal, buildListFilter(userId, query, options), query, options);
    return { items: result.items.map(serialize), meta: result.meta };
  },
  async get(userId, id) {
    return serialize(await findOwned(LearningGoal, userId, id));
  },
  async create(userId, payload) {
    const goal = await LearningGoal.create({ ...payload, userId });
    return serialize(goal);
  },
  async update(userId, id, payload) {
    const goal = await LearningGoal.findOneAndUpdate(
      { _id: id, userId },
      { $set: payload },
      { returnDocument: 'after', runValidators: true }
    );
    if (!goal) await findOwned(LearningGoal, userId, id);
    return serialize(goal);
  },
  async remove(userId, id) {
    await deleteOwned(LearningGoal, userId, id);
  }
};
