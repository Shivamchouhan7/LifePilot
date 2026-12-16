import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { createAuthRouter } from './routes/auth.routes.js';
import { createTasksRouter } from './routes/tasks.routes.js';
import { createApplicationsRouter } from './routes/applications.routes.js';
import { createLearningRouter } from './routes/learning.routes.js';
import { createProjectsRouter } from './routes/projects.routes.js';
import { createNotesRouter } from './routes/notes.routes.js';
import { createEventsRouter } from './routes/events.routes.js';
import { createCalendarRouter } from './routes/calendar.routes.js';
import { createSettingsRouter } from './routes/settings.routes.js';
import { createApiRateLimiter } from './middleware/rateLimit.js';
import { sanitize } from './middleware/sanitize.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { validate } from './middleware/validate.js';

morgan.token('path', (req) => req.path);

export function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.clientOrigin, credentials: true }));
  app.use(morgan(':method :path :status :response-time ms', {
    skip: () => config.nodeEnv === 'test'
  }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(sanitize);
  app.use('/api', createApiRateLimiter());

  app.get('/api/health', validate(), (_req, res) => {
    res.json({ data: { status: 'ok' } });
  });
  app.use('/api/auth', createAuthRouter(config));
  app.use('/api/tasks', createTasksRouter(config));
  app.use('/api/applications', createApplicationsRouter(config));
  app.use('/api/learning-goals', createLearningRouter(config));
  app.use('/api/projects', createProjectsRouter(config));
  app.use('/api/notes', createNotesRouter(config));
  app.use('/api/calendar', createCalendarRouter(config));
  app.use('/api/events', createEventsRouter(config));
  app.use('/api/settings', createSettingsRouter(config));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
