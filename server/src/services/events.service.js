import { CalendarEvent } from '../models/CalendarEvent.js';
import { createResourceService } from './resource.service.js';

export const eventsService = createResourceService(CalendarEvent, {
  searchFields: ['title'],
  filters: ['type'],
  defaultSort: { start: 1, _id: 1 },
  allowedSorts: { start: 'start', end: 'end', title: 'title' }
});
