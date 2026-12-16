import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { ownedDocumentOptions } from '../utils/schemaOptions.js';

const milestoneSchema = new mongoose.Schema({
  id: { type: String, default: randomUUID },
  title: { type: String, required: true, trim: true, maxlength: 150 },
  done: { type: Boolean, default: false },
  dueDate: { type: String, default: null, match: /^\d{4}-\d{2}-\d{2}$/ }
}, { _id: false, strict: 'throw' });

const projectSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, default: '', maxlength: 1000 },
  techStack: { type: [{ type: String, trim: true, maxlength: 80 }], default: [], validate: (v) => v.length <= 30 },
  repoUrl: { type: String, default: '', maxlength: 2048 },
  liveUrl: { type: String, default: '', maxlength: 2048 },
  status: { type: String, enum: ['planning', 'active', 'paused', 'completed'], default: 'active' },
  startDate: { type: String, default: () => new Date().toISOString().slice(0, 10), match: /^\d{4}-\d{2}-\d{2}$/ },
  targetDate: { type: String, default: null, match: /^\d{4}-\d{2}-\d{2}$/ },
  milestones: { type: [milestoneSchema], default: [], validate: (v) => v.length <= 50 },
  notes: { type: String, default: '', maxlength: 2000 }
}, ownedDocumentOptions());

projectSchema.index({ userId: 1 });
projectSchema.index({ userId: 1, status: 1 });
projectSchema.index({ userId: 1, targetDate: 1 });
projectSchema.index({ userId: 1, name: 'text', description: 'text', techStack: 'text' });

export const Project = mongoose.model('Project', projectSchema);
