// Generic REST router for one collection: GET list / GET one / POST / PATCH / DELETE.
// Supports simple json-server-like query params: field filters, _sort, _order, _limit.
import { Router } from 'express';
import { nextId } from '../db.js';

export function collectionRouter(db, name, idPrefix) {
  const router = Router();
  const items = () => db.collection(name);

  router.get('/', (req, res) => {
    const { _sort, _order = 'asc', _limit, ...filters } = req.query;
    delete filters.fail;
    let result = items().filter((item) =>
      Object.entries(filters).every(([k, v]) => String(item[k]) === String(v)),
    );
    if (_sort) {
      const dir = _order === 'desc' ? -1 : 1;
      result = [...result].sort((a, b) => (a[_sort] > b[_sort] ? dir : -dir));
    }
    if (_limit) result = result.slice(0, Number(_limit));
    res.json(result);
  });

  router.get('/:id', (req, res) => {
    const item = items().find((i) => i.id === req.params.id);
    return item ? res.json(item) : res.status(404).json({ message: `${name} item not found` });
  });

  router.post('/', (req, res) => {
    const now = new Date().toISOString();
    const item = { id: nextId(idPrefix), createdAt: now, updatedAt: now, ...req.body };
    items().unshift(item);
    db.save();
    res.status(201).json(item);
  });

  router.patch('/:id', (req, res) => {
    const item = items().find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ message: `${name} item not found` });
    Object.assign(item, req.body, { id: item.id, updatedAt: new Date().toISOString() });
    db.save();
    return res.json(item);
  });

  router.delete('/:id', (req, res) => {
    const list = items();
    const index = list.findIndex((i) => i.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: `${name} item not found` });
    list.splice(index, 1);
    db.save();
    return res.status(204).end();
  });

  return router;
}
