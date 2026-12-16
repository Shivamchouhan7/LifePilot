import { settingsService } from '../services/settings.service.js';

export const settingsController = {
  get: async (req, res) => {
    const data = await settingsService.get(req.user);
    res.json({ data });
  },
  update: async (req, res) => {
    const data = await settingsService.update(req.user, req.validated.body);
    res.json({ data });
  }
};
