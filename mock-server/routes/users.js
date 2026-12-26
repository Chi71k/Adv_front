// User management (Administrator only, see app.js).
import { Router } from 'express';
import { ROLE_PERMISSIONS } from '../permissions.js';
import { publicUser } from './auth.js';

export function usersRouter(db) {
  const router = Router();

  router.get('/', (_req, res) => res.json(db.collection('users').map(publicUser)));

  router.patch('/:id/role', (req, res) => {
    const user = db.collection('users').find((u) => u.id === req.params.id);
    const { role } = req.body ?? {};
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!Object.hasOwn(ROLE_PERMISSIONS, role))
      return res.status(400).json({ message: 'Unknown role' });
    // Otherwise the last administrator could lock everybody out.
    if (user.id === req.user.id)
      return res.status(400).json({ message: 'You cannot change your own role' });
    user.role = role;
    db.save();
    return res.json(publicUser(user));
  });

  return router;
}
