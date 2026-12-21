import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import expenseRoutes from './routes/expense.routes.js';
import { CATEGORIES } from './utils/categories.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  // Behind Render's proxy: lets the rate limiter see the real client IP.
  if (env.nodeEnv === 'production') app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: env.clientOrigins }));
  app.use(express.json({ limit: '100kb' }));
  if (!env.isTest) app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
  });
  app.get('/api/categories', (_req, res) => res.json(CATEGORIES));

  app.use('/api/auth', authRoutes);
  app.use('/api/expenses', expenseRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
