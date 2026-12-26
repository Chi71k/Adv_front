// Mock authentication: checks email/password against the "users" collection
// and returns a fake token. NOT secure - only for the assignment demo.
import { Router } from 'express';
import { requireAuth } from '../permissions.js';

export const publicUser = ({ password: _password, ...user }) => user;

export function authRouter(db) {
  const router = Router();

  router.post('/login', (req, res) => {
    const { email = '', password = '' } = req.body || {};
    const user = db
      .collection('users')
      .find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });
    return res.json({ token: `mock-token-${user.id}`, user: publicUser(user) });
  });

  // Who am I? The client asks on start, so a changed role is picked up after a page reload.
  router.get('/me', requireAuth, (req, res) => res.json(publicUser(req.user)));

  // Names for "assignee" and comment authors; every signed-in user may see them.
  router.get('/users', requireAuth, (_req, res) => {
    res.json(db.collection('users').map(({ id, name, role }) => ({ id, name, role })));
  });

  return router;
}
