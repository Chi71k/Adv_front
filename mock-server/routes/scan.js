// POST /api/scan - runs the mock scoring heuristic and stores the result in "scans".
// Mock scoring heuristic. In the full system this endpoint is served by the Python ML service (thesis).
import { Router } from 'express';
import { computeRiskScore } from '../scoring.js';
import { nextId } from '../db.js';

export function scanRouter(db) {
  const router = Router();

  router.post('/', (req, res) => {
    const { url } = req.body || {};
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ message: 'Field "url" is required' });
    }
    let result;
    try {
      result = computeRiskScore(url);
    } catch {
      return res.status(422).json({ message: 'Invalid URL format' });
    }
    const scan = {
      id: nextId('scan'),
      ...result,
      userId: req.userId ?? null,
      createdAt: new Date().toISOString(),
    };
    db.collection('scans').unshift(scan);
    db.save();
    return res.status(201).json(scan);
  });

  return router;
}
