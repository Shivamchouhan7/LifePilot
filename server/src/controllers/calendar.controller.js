import { calendarService } from '../services/calendar.service.js';

export const calendarController = {
  list: async (req, res) => {
    const data = await calendarService.getEvents(req.user._id, req.validated.query);
    res.json({ data });
  }
};
