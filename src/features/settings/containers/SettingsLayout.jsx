// Layout route /settings: tabs + the selected child page. The Detection tab is hidden without
// the permission; opening its URL by hand is stopped by the route guard (app/router.jsx).
import { Outlet } from 'react-router-dom';
import { TabNav } from '@/shared/ui';
import { useCan } from '@/features/auth';
import { PERMISSIONS } from '@/shared/lib/permissions';

export default function SettingsLayout() {
  const canConfigure = useCan(PERMISSIONS.DETECTION_CONFIGURE);
  const tabs = [
    { to: '/settings/appearance', label: 'Appearance' },
    ...(canConfigure ? [{ to: '/settings/detection', label: 'Detection' }] : []),
  ];
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold">Settings</h1>
      <TabNav label="Settings" tabs={tabs} />
      <Outlet />
    </div>
  );
}
