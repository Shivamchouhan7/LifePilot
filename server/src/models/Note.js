import mongoose from 'mongoose';
import { ownedDocumentOptions } from '../utils/schemaOptions.js';

const noteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  body: { type: String, default: '', maxlength: 50000 },
  category: { type: String, default: 'General', maxlength: 60 },
  tags: { type: [{ type: String, trim: true, maxlength: 80 }], default: [], validate: (v) => v.length <= 20 },
  pinned: { type: Boolean, default: false },
  type: { type: String, enum: ['note', 'link', 'interview_prep', 'resource'], default: 'note' },
  url: { type: String, default: '', maxlength: 2048 }
}, ownedDocumentOptions());

noteSchema.index({ userId: 1 });
noteSchema.index({ userId: 1, category: 1, pinned: -1, updatedAt: -1 });
noteSchema.index({ userId: 1, title: 'text', body: 'text', category: 'text', tags: 'text' });

export const Note = mongoose.model('Note', noteSchema);
