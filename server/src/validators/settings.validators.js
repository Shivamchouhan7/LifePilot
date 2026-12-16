import { z } from 'zod';
import { requirePatchFields } from './common.validators.js';

const profileSchema = z.strictObject({
  name: z.string().trim().min(1).max(80),
  role: z.string().max(80),
  avatar: z.string().max(2048)
});

export const updateSettingsSchema = requirePatchFields(z.strictObject({
  profile: profileSchema.partial(),
  theme: z.enum(['dark', 'light']),
  notifications: z.boolean(),
  dateFormat: z.enum(['MMM d, yyyy', 'MM/dd/yyyy', 'dd/MM/yyyy', 'yyyy-MM-dd']),
  timeFormat: z.enum(['12h', '24h']),
  defaultTaskPriority: z.enum(['low', 'medium', 'high'])
}).partial()).superRefine((settings, context) => {
  if (settings.profile && Object.keys(settings.profile).length === 0) {
    context.addIssue({ code: 'custom', path: ['profile'], message: 'Profile updates must include at least one field.' });
  }
});

export const settingsNoInputSchema = z.strictObject({});
