import mongoose from 'mongoose';
import { ownedDocumentOptions } from '../utils/schemaOptions.js';

const profileSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  role: { type: String, default: 'Staff Frontend Engineer', maxlength: 80 },
  avatar: { type: String, default: '', maxlength: 2048 }
}, { _id: false, strict: 'throw' });

const settingsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  profile: { type: profileSchema, required: true },
  theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
  notifications: { type: Boolean, default: true },
  dateFormat: { type: String, enum: ['MMM d, yyyy', 'MM/dd/yyyy', 'dd/MM/yyyy', 'yyyy-MM-dd'], default: 'MMM d, yyyy' },
  timeFormat: { type: String, enum: ['12h', '24h'], default: '12h' },
  defaultTaskPriority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' }
}, ownedDocumentOptions());

export const Settings = mongoose.model('Settings', settingsSchema);
