import { eventsController } from '../controllers/events.controller.js';
import {
  calendarEventIdSchema,
  calendarEventListSchema,
  createCalendarEventSchema,
  updateCalendarEventSchema
} from '../validators/calendar.validators.js';
import { createResourceRouter } from './resource.routes.js';

export const createEventsRouter = (config) => createResourceRouter({
  config,
  controller: eventsController,
  schemas: {
    id: calendarEventIdSchema,
    list: calendarEventListSchema,
    create: createCalendarEventSchema,
    update: updateCalendarEventSchema
  }
});
