// Layout route /admin: common title and tabs for all administration pages.
import { Outlet } from 'react-router-dom';
import { TabNav } from '@/shared/ui';

const TABS = [
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/access', label: 'Roles & permissions' },
];

export default function AdminLayout() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold">Administration</h1>
      <TabNav label="Administration" tabs={TABS} />
      <Outlet />
    </div>
  );
}
