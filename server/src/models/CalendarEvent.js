import mongoose from 'mongoose';
import { ownedDocumentOptions } from '../utils/schemaOptions.js';

const eventSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  type: {
    type: String,
    enum: ['event-task', 'event-interview', 'event-assessment', 'event-followup', 'event-deadline'],
    default: 'event-task'
  },
  start: { type: Date, required: true },
  end: { type: Date, required: true }
}, ownedDocumentOptions());

eventSchema.index({ userId: 1 });
eventSchema.index({ userId: 1, start: 1 });

export const CalendarEvent = mongoose.model('CalendarEvent', eventSchema);
