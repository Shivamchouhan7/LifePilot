import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { ownedDocumentOptions } from '../utils/schemaOptions.js';

function nestedId() {
  return { id: { type: String, default: randomUUID }, _id: false };
}

const topicSchema = new mongoose.Schema({
  ...nestedId(),
  name: { type: String, required: true, trim: true, maxlength: 150 },
  done: { type: Boolean, default: false }
}, { strict: 'throw' });

const lessonSchema = new mongoose.Schema({
  ...nestedId(),
  title: { type: String, required: true, trim: true, maxlength: 200 },
  done: { type: Boolean, default: false }
}, { strict: 'throw' });

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  url: { type: String, required: true, maxlength: 2048 }
}, { _id: false, strict: 'throw' });

const learningGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skill: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, default: 'Engineering', maxlength: 50 },
  topics: { type: [topicSchema], default: [], validate: (v) => v.length <= 100 },
  lessons: { type: [lessonSchema], default: [], validate: (v) => v.length <= 200 },
  resources: { type: [resourceSchema], default: [], validate: (v) => v.length <= 50 },
  nextRevisionDate: { type: String, default: null, match: /^\d{4}-\d{2}-\d{2}$/ }
}, ownedDocumentOptions());

learningGoalSchema.index({ userId: 1 });
learningGoalSchema.index({ userId: 1, category: 1 });
learningGoalSchema.index({ userId: 1, skill: 'text', category: 'text' });

export const LearningGoal = mongoose.model('LearningGoal', learningGoalSchema);
