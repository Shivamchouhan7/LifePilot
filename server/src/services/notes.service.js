import { Note } from '../models/Note.js';
import { toPlainDocument } from '../utils/schemaOptions.js';
import { buildListFilter, deleteOwned, findOwned, listPage } from '../utils/pagination.js';

const options = {
  searchFields: ['title', 'body', 'category', 'tags'],
  filters: ['category', 'pinned'],
  defaultSort: { pinned: -1, updatedAt: -1, _id: 1 },
  allowedSorts: { createdAt: 'createdAt', updatedAt: 'updatedAt', title: 'title', pinned: 'pinned' }
};

export const notesService = {
  async list(userId, query) {
    const result = await listPage(Note, buildListFilter(userId, query, options), query, options);
    return { items: result.items.map(toPlainDocument), meta: result.meta };
  },
  async get(userId, id) {
    return toPlainDocument(await findOwned(Note, userId, id));
  },
  async create(userId, payload) {
    return toPlainDocument(await Note.create({ ...payload, userId }));
  },
  async update(userId, id, payload) {
    const note = await Note.findOneAndUpdate(
      { _id: id, userId },
      { $set: payload },
      { returnDocument: 'after', runValidators: true }
    );
    if (!note) await findOwned(Note, userId, id);
    return toPlainDocument(note);
  },
  async remove(userId, id) {
    await deleteOwned(Note, userId, id);
  }
};
