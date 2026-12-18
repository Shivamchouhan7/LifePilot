import { Settings } from '../models/Settings.js';
import { toPlainDocument } from '../utils/schemaOptions.js';

const DEFAULT_ROLE = 'Staff Frontend Engineer';

function serialize(settings, email) {
  const result = toPlainDocument(settings);
  result.profile.email = email;
  return result;
}

export const settingsService = {
  async get(user) {
    const settings = await Settings.findOneAndUpdate(
      { userId: user._id },
      { $setOnInsert: { profile: { name: user.name, role: DEFAULT_ROLE, avatar: '' } } },
      { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );
    return serialize(settings, user.email);
  },

  async update(user, payload) {
    const current = await Settings.findOneAndUpdate(
      { userId: user._id },
      { $setOnInsert: { profile: { name: user.name, role: DEFAULT_ROLE, avatar: '' } } },
      { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );
    const update = {};
    for (const [key, value] of Object.entries(payload)) {
      if (key === 'profile') {
        for (const [field, fieldValue] of Object.entries(value)) update[`profile.${field}`] = fieldValue;
      } else {
        update[key] = value;
      }
    }
    const settings = Object.keys(update).length
      ? await Settings.findOneAndUpdate(
        { _id: current._id, userId: user._id },
        { $set: update },
        { returnDocument: 'after', runValidators: true }
      )
      : current;
    return serialize(settings, user.email);
  }
};
