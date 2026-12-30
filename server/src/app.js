import express from 'express';
import { corsMiddleware } from './middleware/cors.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { rejectNul } from './middleware/input.js';
import { adminRouter, settingsRouter } from './routes/admin.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { bookingsRouter } from './routes/bookings.routes.js';
import { catalogRouter } from './routes/catalog.routes.js';
import { chatRouter } from './routes/chat.routes.js';
import { jobsRouter } from './routes/jobs.routes.js';
import { paymentsRouter } from './routes/payments.routes.js';
import { photosRouter } from './routes/photos.routes.js';
import { remindersRouter } from './routes/reminders.routes.js';
import { scheduleRouter } from './routes/schedule.routes.js';

// Builds the Express app without listening, so tests can send requests with supertest.
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(corsMiddleware);
  app.use(express.json({ limit: '100kb' }));
  app.use(rejectNul);

  const api = express.Router();
  // Resource routers (docs/api/01-auth.md ... 10-admin.md) are mounted here.
  api.use('/auth', authRouter);
  api.use(catalogRouter);
  api.use('/conversations', chatRouter);
  api.use('/schedule', scheduleRouter);
  api.use('/bookings', bookingsRouter);
  api.use('/bookings', photosRouter);
  api.use('/payments', paymentsRouter);
  api.use('/reminders', remindersRouter);
  api.use('/jobs', jobsRouter);
  api.use('/admin', adminRouter);
  api.use('/settings', settingsRouter);
  app.use('/api', api);

  app.use('/api', notFoundHandler);
  app.use(errorHandler);
  return app;
}
