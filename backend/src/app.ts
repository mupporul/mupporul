import express, { Express } from 'express';
import cors from 'cors';
import { templesRouter } from './routes/temples.js';
import { submissionsRouter } from './routes/submissions.js';
import { usersRouter } from './routes/users.js';
import { metaRouter } from './routes/meta.js';
import { uploadRouter } from './routes/upload.js';
import { deitiesRouter } from './routes/deities.js';
import { solutionTagsRouter } from './routes/solutionTags.js';
import { naamaVilakkamRouter } from './routes/naamaVilakkam.js';
import { storybookRouter } from './routes/storybook.js';
import { mjquizRouter } from './routes/mjquiz.js';

function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true; // Same-origin, server-to-server, and integration test requests
  const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  if (process.env.APP_URL) {
    extraOrigins.push(process.env.APP_URL.trim().replace(/\/$/, ''));
  }

  const normalized = origin.replace(/\/$/, '');
  if (extraOrigins.includes(normalized)) return true;
  if (normalized === 'https://mupporul.github.io') return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized)) return true;
  if (/^https:\/\/[a-z0-9-]+\.run\.app$/.test(normalized)) return true;
  if (/^https:\/\/[a-z0-9-]+\.onrender\.com$/.test(normalized)) return true;
  return false;
}

export function createBackendApp(): Express {
  const app = express();

  const corsOptions: cors.CorsOptions = {
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
      } else {
        callback(new Error('CORS origin not allowed'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma', 'Expires', 'X-Requested-With', 'Accept'],
    exposedHeaders: ['Cache-Control', 'Pragma', 'Expires'],
  };

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Prevent API caching so clients always receive 100% fresh data
  app.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  });

  // Mount API Routes
  app.use('/api/temples', templesRouter);
  app.use('/api/submissions', submissionsRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/deities', deitiesRouter);
  app.use('/api/solution-tags', solutionTagsRouter);
  app.use('/api/naama-vilakkam', naamaVilakkamRouter);
  app.use('/api/storybook', storybookRouter);
  app.use('/api/mjquiz', mjquizRouter);
  app.use('/api/upload', uploadRouter);
  app.use('/api', metaRouter);

  return app;
}
