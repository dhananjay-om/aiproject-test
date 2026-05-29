import path from 'node:path';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env, isProd } from './config/env.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/auth.js';
import { blogsRouter } from './routes/blogs.js';
import { categoriesRouter } from './routes/categories.js';
import { settingsRouter } from './routes/settings.js';
import { uploadsRouter } from './routes/uploads.js';
import { statsRouter } from './routes/stats.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.CORS_ORIGINS,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan(isProd ? 'combined' : 'dev'));

  // Serve uploaded images statically.
  app.use('/uploads', express.static(path.resolve(process.cwd(), env.UPLOAD_DIR)));

  app.get('/api/v1/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/blogs', blogsRouter);
  app.use('/api/v1/categories', categoriesRouter);
  app.use('/api/v1/settings', settingsRouter);
  app.use('/api/v1/uploads', uploadsRouter);
  app.use('/api/v1/stats', statsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
