// Mock authentication: checks email/password against the "users" collection
// and returns a fake token. NOT secure - only for the assignment demo.
import { Router } from 'express';

const publicUser = ({ password: _password, ...user }) => user;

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

  router.get('/users', (_req, res) => {
    res.json(db.collection('users').map(publicUser));
  });

  return router;
}
