import { PERMISSIONS } from '@/shared/lib/permissions';

// `permission` = the link is shown only to roles that have it.
export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/scanner', label: 'URL Scanner' },
  { to: '/search', label: 'URL Search' },
  { to: '/cases', label: 'Cases' },
  { to: '/registry', label: 'URL Registry' },
  { to: '/team', label: 'Team', permission: PERMISSIONS.TEAM_VIEW },
  { to: '/admin', label: 'Administration', permission: PERMISSIONS.USERS_MANAGE },
  { to: '/settings', label: 'Settings' },
];
