// Builds the Express app without starting it, so tests can run it with their own database.
// Mock scoring heuristic. In the full system /api/scan is served by the Python ML service (thesis).
import express from 'express';
import cors from 'cors';
import { guardCaseWrites, readOnly, requireAuth, requirePermission } from './permissions.js';
import { authRouter } from './routes/auth.js';
import { scanRouter } from './routes/scan.js';
import { collectionRouter } from './routes/collection.js';
import { commentsRouter } from './routes/comments.js';
import { registryRouter } from './routes/registry.js';
import { usersRouter } from './routes/users.js';

export function createApp({ db, minDelay = 0, maxDelay = 0, failRate = 0, registrySize = 5000 }) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

  // Artificial latency so the UI really shows its "loading" state. It is random, so a later
  // request can be answered BEFORE an earlier one (see "race conditions" in the report).
  app.use((_req, _res, next) => {
    setTimeout(next, minDelay + Math.random() * (maxDelay - minDelay));
  });

  // Error simulation: "?fail=1" forces an error, failRate adds random ones.
  app.use((req, res, next) => {
    if (req.query.fail === '1' || Math.random() < failRate) {
      return res.status(500).json({ message: 'Simulated server error (mock API)' });
    }
    return next();
  });

  // Reads the fake token "mock-token-<userId>" set by the frontend interceptor.
  // The role comes from OUR database, never from the client.
  app.use((req, _res, next) => {
    const match = /^Bearer mock-token-(.+)$/.exec(req.headers.authorization || '');
    req.user = (match && db.collection('users').find((u) => u.id === match[1])) || null;
    req.userId = req.user?.id ?? null;
    next();
  });

  app.use('/api/auth', authRouter(db));

  // Everything below is for signed-in users only.
  app.use(requireAuth);
  app.use('/api/scan', requirePermission('scan:run'), scanRouter(db));
  app.use('/api/scans', readOnly, collectionRouter(db, 'scans', 'scan'));
  app.use('/api/cases/:id/comments', requirePermission('case:review'), commentsRouter(db));
  app.use('/api/cases', guardCaseWrites, collectionRouter(db, 'cases', 'case'));
  app.use('/api/registry', registryRouter({ size: registrySize }));
  app.use('/api/users', requirePermission('users:manage'), usersRouter(db));

  app.use((_req, res) => res.status(404).json({ message: 'Endpoint not found' }));
  return app;
}
