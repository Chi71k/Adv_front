// POST /api/cases/:id/comments - the author is taken from the auth token on the server,
// so the client never sends "who am I" (like a real backend would do).
import { Router } from 'express';
import { nextId } from '../db.js';

export function commentsRouter(db) {
  const router = Router({ mergeParams: true });

  router.post('/', (req, res) => {
    const item = db.collection('cases').find((c) => c.id === req.params.id);
    if (!item) return res.status(404).json({ message: 'cases item not found' });
    const text = String(req.body?.text || '').trim();
    if (!text) return res.status(400).json({ message: 'Comment text is required' });
    const comment = {
      id: nextId('cmt'),
      authorId: req.userId,
      text,
      createdAt: new Date().toISOString(),
    };
    item.comments = [...(item.comments || []), comment];
    item.updatedAt = comment.createdAt;
    db.save();
    return res.status(201).json(item);
  });

  return router;
}
