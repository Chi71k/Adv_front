// Server-side copy of the role table. The client copy (src/shared/lib/permissions.js) only decides
// what to SHOW; this one decides what is ALLOWED. A unit test checks that both tables are equal.
const ANALYST = ['scan:run', 'case:review'];
const MANAGER = [...ANALYST, 'case:assign', 'case:close', 'team:view'];
const ADMIN = [...MANAGER, 'detection:configure', 'users:manage'];

export const ROLE_PERMISSIONS = { analyst: ANALYST, manager: MANAGER, admin: ADMIN };

export const roleCan = (role, permission) => Boolean(ROLE_PERMISSIONS[role]?.includes(permission));

const forbid = (res) => res.status(403).json({ message: 'You do not have permission to do this' });

/** 401 = "I do not know who you are". */
export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ message: 'Please sign in' });
  return next();
}

/** 403 = "I know who you are, but your role may not do this". */
export const requirePermission = (permission) => (req, res, next) =>
  roleCan(req.user?.role, permission) ? next() : forbid(res);

/** GET is allowed for every signed-in user, everything else is rejected. */
export const readOnly = (req, res, next) => (req.method === 'GET' ? next() : forbid(res));

const CLOSING_STATUSES = ['confirmed_fraud', 'false_positive'];

/** Case rules: which permission is needed depends on WHICH field is being changed. */
export function guardCaseWrites(req, res, next) {
  const { role } = req.user;
  if (req.method === 'GET') return next();
  if (req.method === 'POST') {
    // A new case always starts from the beginning, whatever the client sent.
    req.body = { ...req.body, status: 'new', assigneeId: null, comments: [] };
    return roleCan(role, 'scan:run') ? next() : forbid(res);
  }
  if (req.method === 'PATCH') {
    const { status, assigneeId } = req.body ?? {};
    const needed = [];
    if (status !== undefined)
      needed.push(CLOSING_STATUSES.includes(status) ? 'case:close' : 'case:review');
    if (assigneeId !== undefined) needed.push('case:assign');
    if (needed.length === 0 || !needed.every((p) => roleCan(role, p))) return forbid(res);
    // Only these two fields may be changed (undefined keys are dropped).
    req.body = JSON.parse(JSON.stringify({ status, assigneeId }));
    return next();
  }
  return forbid(res); // cases are never deleted
}
