// URL Registry endpoints.
//   GET /            - the WHOLE data set (Assignment 2 studies client-side processing)
//   GET /search      - server-side search, one page of results (Assignment 3)
//   GET /:id         - one record
import { Router } from 'express';
import { generateRegistry } from '../registry.js';

const PAGE_SIZE = 15;

export function searchRegistry(records, { q = '', verdict = 'all', category = 'all', page = 1 }) {
  const query = String(q).trim().toLowerCase();
  const found = records.filter(
    (r) =>
      (!query || r.url.toLowerCase().includes(query)) &&
      (verdict === 'all' || r.verdict === verdict) &&
      (category === 'all' || r.category === category),
  );
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, Math.floor(Number(page)) || 1), pages);
  const start = (current - 1) * PAGE_SIZE;
  return {
    items: found.slice(start, start + PAGE_SIZE),
    total: found.length,
    page: current,
    pages,
  };
}

export function registryRouter({ size = 5000 } = {}) {
  const router = Router();
  const records = generateRegistry(size); // generated once, kept in memory

  router.get('/', (_req, res) => res.json(records));

  router.get('/search', (req, res) => res.json(searchRegistry(records, req.query)));

  router.get('/:id', (req, res) => {
    const item = records.find((r) => r.id === req.params.id);
    return item ? res.json(item) : res.status(404).json({ message: 'Record not found' });
  });

  return router;
}
