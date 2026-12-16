import mongoose from 'mongoose';
import { ownedDocumentOptions } from '../utils/schemaOptions.js';

const applicationStatuses = ['interested', 'applied', 'assessment', 'interview', 'hr_round', 'offered', 'rejected', 'withdrawn'];
const historySchema = new mongoose.Schema({
  status: { type: String, enum: applicationStatuses, required: true },
  at: { type: Date, required: true },
  note: { type: String, default: '', maxlength: 500 }
}, { _id: false, strict: 'throw' });

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true, trim: true, maxlength: 150 },
  jobTitle: { type: String, required: true, trim: true, maxlength: 150 },
  jobType: { type: String, enum: ['internship', 'full_time', 'part_time'], default: 'full_time' },
  source: { type: String, required: true, trim: true, maxlength: 100, default: 'LinkedIn' },
  url: { type: String, default: '', maxlength: 2048 },
  appliedDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  status: { type: String, enum: applicationStatuses, default: 'interested' },
  recruiterName: { type: String, default: '', maxlength: 100 },
  recruiterEmail: { type: String, default: '', maxlength: 254 },
  description: { type: String, default: '', maxlength: 5000 },
  skills: { type: [{ type: String, trim: true, maxlength: 100 }], default: [], validate: (v) => v.length <= 20 },
  salary: { type: String, default: '', maxlength: 150 },
  location: { type: String, default: '', maxlength: 150 },
  followUpDate: { type: String, default: null, match: /^\d{4}-\d{2}-\d{2}$/ },
  interviewAt: { type: Date, default: null },
  assessmentAt: { type: Date, default: null },
  notes: { type: String, default: '', maxlength: 5000 },
  statusHistory: { type: [historySchema], default: [], validate: (v) => v.length <= 100 }
}, ownedDocumentOptions());

applicationSchema.index({ userId: 1 });
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, appliedDate: -1 });
applicationSchema.index({ userId: 1, company: 'text', jobTitle: 'text', source: 'text', location: 'text', recruiterName: 'text', skills: 'text' });

export { applicationStatuses };
export const Application = mongoose.model('Application', applicationSchema);
