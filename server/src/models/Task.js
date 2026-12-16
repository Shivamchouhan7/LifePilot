import mongoose from 'mongoose';
import { ownedDocumentOptions } from '../utils/schemaOptions.js';

const taskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '', maxlength: 2000 },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  status: { type: String, enum: ['todo', 'in_progress', 'completed'], default: 'todo' },
  dueAt: { type: Date, default: null },
  category: { type: String, default: 'Work', maxlength: 80 },
  tags: { type: [{ type: String, trim: true, maxlength: 80 }], default: [], validate: (v) => v.length <= 10 },
  recurring: { type: String, enum: ['daily', 'weekly', 'monthly', null], default: null },
  completedAt: { type: Date, default: null },
  projectId: { type: String, default: null, maxlength: 64 },
  reminderMinutes: { type: Number, default: null, min: 0 },
  recurrenceKey: { type: String, select: false, default: undefined }
}, ownedDocumentOptions());

taskSchema.index({ userId: 1 });
taskSchema.index({ userId: 1, status: 1, dueAt: 1 });
taskSchema.index({ userId: 1, title: 'text', description: 'text', category: 'text', tags: 'text' });
taskSchema.index({ recurrenceKey: 1 }, { unique: true, sparse: true });

export const Task = mongoose.model('Task', taskSchema);
