// Role-Based Access Control: ONE table that says which role may do what.
// Components never check a role name ("if role === 'admin'"); they ask for a permission.
// To change the rules or add a role, edit only this file (and its server copy:
// mock-server/permissions.js - the server is what really protects the data).
export const ROLES = Object.freeze({
  ADMIN: 'admin', // Administrator
  MANAGER: 'manager', // Manager
  ANALYST: 'analyst', // Regular user
});

export const ROLE_LABELS = Object.freeze({
  admin: 'Administrator',
  manager: 'Manager',
  analyst: 'Analyst (regular user)',
});

export const PERMISSIONS = Object.freeze({
  SCAN_RUN: 'scan:run',
  CASE_REVIEW: 'case:review',
  CASE_ASSIGN: 'case:assign',
  CASE_CLOSE: 'case:close',
  TEAM_VIEW: 'team:view',
  DETECTION_CONFIGURE: 'detection:configure',
  USERS_MANAGE: 'users:manage',
});

export const PERMISSION_LABELS = Object.freeze({
  'scan:run': 'Scan URLs',
  'case:review': 'Start a review and comment on cases',
  'case:assign': 'Assign cases to analysts',
  'case:close': 'Close cases (confirm fraud / false positive)',
  'team:view': 'See the team workload',
  'detection:configure': 'Change the detection threshold',
  'users:manage': 'Manage users and their roles',
});

const ANALYST = [PERMISSIONS.SCAN_RUN, PERMISSIONS.CASE_REVIEW];
const MANAGER = [
  ...ANALYST,
  PERMISSIONS.CASE_ASSIGN,
  PERMISSIONS.CASE_CLOSE,
  PERMISSIONS.TEAM_VIEW,
];
const ADMIN = [...MANAGER, PERMISSIONS.DETECTION_CONFIGURE, PERMISSIONS.USERS_MANAGE];

export const ROLE_PERMISSIONS = Object.freeze({
  analyst: ANALYST,
  manager: MANAGER,
  admin: ADMIN,
});

/** Unknown role -> no permissions (deny by default). */
export const roleCan = (role, permission) => Boolean(ROLE_PERMISSIONS[role]?.includes(permission));
