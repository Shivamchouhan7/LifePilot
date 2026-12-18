import { toPlainDocument } from '../utils/schemaOptions.js';
import { buildListFilter, deleteOwned, findOwned, listPage } from '../utils/pagination.js';

export function createResourceService(Model, options = {}) {
  return {
    async list(userId, query) {
      const filter = buildListFilter(userId, query, options);
      const result = await listPage(Model, filter, query, options);
      return {
        items: result.items.map((item) => toPlainDocument(item)),
        meta: result.meta
      };
    },

    async get(userId, id) {
      return toPlainDocument(await findOwned(Model, userId, id));
    },

    async create(userId, payload) {
      const item = await Model.create({ ...payload, userId });
      return toPlainDocument(item);
    },

    async update(userId, id, payload) {
      const item = await Model.findOneAndUpdate(
        { _id: id, userId },
        { $set: payload },
        { returnDocument: 'after', runValidators: true, context: 'query' }
      );
      if (!item) {
        await findOwned(Model, userId, id);
      }
      return toPlainDocument(item);
    },

    async remove(userId, id) {
      await deleteOwned(Model, userId, id);
    }
  };
}
