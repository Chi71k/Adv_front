// FraudShield mock backend: one Express process serves both CRUD and the scoring endpoint.
// Mock scoring heuristic. In the full system /api/scan is served by the Python ML service (thesis).
import express from 'express';
import cors from 'cors';
import { createDb } from './db.js';
import { authRouter } from './routes/auth.js';
import { scanRouter } from './routes/scan.js';
import { collectionRouter } from './routes/collection.js';
import { commentsRouter } from './routes/comments.js';
import { registryRouter } from './routes/registry.js';

const PORT = Number(process.env.MOCK_PORT || 4000);
const FAIL_RATE = Number(process.env.MOCK_FAIL_RATE || 0); // e.g. 0.1 = 10% random errors
// MOCK_DELAY=<ms> fixes the latency (used by the benchmark scripts for repeatable results).
const FIXED_DELAY = process.env.MOCK_DELAY !== undefined ? Number(process.env.MOCK_DELAY) : null;
const MIN_DELAY = FIXED_DELAY ?? 400;
const MAX_DELAY = FIXED_DELAY ?? 800;
const REGISTRY_SIZE = Number(process.env.REGISTRY_SIZE || 5000);

const db = createDb();
const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Artificial latency so the UI really shows its "loading" state.
app.use((_req, _res, next) => {
  setTimeout(next, MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY));
});

// Error simulation: "?fail=1" forces an error, MOCK_FAIL_RATE adds random ones.
app.use((req, res, next) => {
  if (req.query.fail === '1' || Math.random() < FAIL_RATE) {
    return res.status(500).json({ message: 'Simulated server error (mock API)' });
  }
  return next();
});

// Reads the fake token "mock-token-<userId>" set by the frontend interceptor.
app.use((req, _res, next) => {
  const match = /^Bearer mock-token-(.+)$/.exec(req.headers.authorization || '');
  req.userId = match ? match[1] : null;
  next();
});

app.use('/api/auth', authRouter(db));
app.use('/api/scan', scanRouter(db));
app.use('/api/scans', collectionRouter(db, 'scans', 'scan'));
app.use('/api/cases/:id/comments', commentsRouter(db));
app.use('/api/cases', collectionRouter(db, 'cases', 'case'));
app.use('/api/registry', registryRouter({ size: REGISTRY_SIZE }));

app.use((_req, res) => res.status(404).json({ message: 'Endpoint not found' }));

app.listen(PORT, () => {
  process.stdout.write(
    `Mock API on http://localhost:${PORT}/api  (fail rate: ${FAIL_RATE * 100}%, registry: ${REGISTRY_SIZE} records)\n`,
  );
});
