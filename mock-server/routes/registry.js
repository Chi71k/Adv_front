// URL Registry endpoint (Assignment 2). Returns the WHOLE data set on purpose:
// the assignment studies client-side processing (filter / sort / aggregate) of 2000+ records.
import { Router } from 'express';
import { generateRegistry } from '../registry.js';

export function registryRouter({ size = 5000 } = {}) {
  const router = Router();
  const records = generateRegistry(size); // generated once, kept in memory

  router.get('/', (_req, res) => res.json(records));

  router.get('/:id', (req, res) => {
    const item = records.find((r) => r.id === req.params.id);
    return item ? res.json(item) : res.status(404).json({ message: 'Registry record not found' });
  });

  return router;
}
