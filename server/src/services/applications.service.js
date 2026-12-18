import { Application, applicationStatuses } from '../models/Application.js';
import { AppError } from '../utils/AppError.js';
import { dateOnly, toPlainDocument } from '../utils/schemaOptions.js';
import { buildListFilter, deleteOwned, findOwned, listPage } from '../utils/pagination.js';

const options = {
  searchFields: ['company', 'jobTitle', 'source', 'location', 'recruiterName', 'skills'],
  filters: ['company', 'status', 'jobType', 'source'],
  defaultSort: { appliedDate: -1, _id: 1 },
  allowedSorts: {
    company: 'company', jobTitle: 'jobTitle', status: 'status',
    appliedDate: 'appliedDate', interviewAt: 'interviewAt', followUpDate: 'followUpDate'
  }
};

function serialize(application) {
  const result = toPlainDocument(application);
  result.appliedDate = dateOnly(result.appliedDate);
  result.followUpDate = dateOnly(result.followUpDate);
  return result;
}

function validateMerged(application) {
  if (['interview', 'hr_round'].includes(application.status) && !application.interviewAt) {
    throw new AppError(400, 'VALIDATION_ERROR', 'An interview date and time are required for this status.');
  }
  const applied = application.appliedDate;
  for (const field of ['interviewAt', 'assessmentAt']) {
    const value = application[field];
    if (applied && value && new Date(value).toISOString().slice(0, 10) < applied) {
      throw new AppError(400, 'VALIDATION_ERROR', `${field} cannot be before appliedDate.`);
    }
  }
}

export const applicationsService = {
  async list(userId, query) {
    const filter = buildListFilter(userId, query, options);
    const result = await listPage(Application, filter, query, options);
    return { items: result.items.map(serialize), meta: result.meta };
  },

  async get(userId, id) {
    return serialize(await findOwned(Application, userId, id));
  },

  async create(userId, payload) {
    const status = payload.status || 'interested';
    const appliedDate = payload.appliedDate || new Date().toISOString().slice(0, 10);
    const now = new Date();
    const app = {
      ...payload,
      status,
      appliedDate,
      statusHistory: [{ status, at: now, note: 'Initial application entry' }],
      userId
    };
    validateMerged(app);
    return serialize(await Application.create(app));
  },

  async update(userId, id, payload) {
    const { statusNote, ...fields } = payload;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const current = await findOwned(Application, userId, id);
      const merged = { ...current.toObject(), ...fields };
      validateMerged(merged);
      const statusChanged = fields.status && fields.status !== current.status;
      if (statusChanged && current.statusHistory.length >= 100) {
        throw new AppError(409, 'CONFLICT', 'Application status history has reached its limit.');
      }
      const update = { $set: fields };
      if (statusChanged) {
        update.$push = {
          statusHistory: {
            status: fields.status,
            at: new Date(),
            note: statusNote || `Status updated to ${fields.status}`
          }
        };
      }
      const saved = await Application.findOneAndUpdate(
        { _id: id, userId, status: current.status },
        update,
        { returnDocument: 'after', runValidators: true }
      );
      if (saved) return serialize(saved);
    }
    throw new AppError(409, 'CONFLICT', 'Application changed concurrently. Retry the update.');
  },

  async remove(userId, id) {
    await deleteOwned(Application, userId, id);
  }
};

export { applicationStatuses };
