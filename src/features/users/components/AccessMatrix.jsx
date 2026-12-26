import { PERMISSION_LABELS, ROLE_LABELS, roleCan } from '@/shared/lib/permissions';

export function AccessMatrix() {
  const roles = Object.entries(ROLE_LABELS);
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-slate-500">
        <tr>
          <th className="py-1 font-medium">Permission</th>
          {roles.map(([role, label]) => (
            <th key={role} className="py-1 font-medium">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Object.entries(PERMISSION_LABELS).map(([permission, label]) => (
          <tr key={permission} className="border-t border-slate-100 dark:border-slate-800">
            <td className="py-2">
              {label} <code className="text-xs text-slate-500">{permission}</code>
            </td>
            {roles.map(([role]) => (
              <td key={role} className="py-2">
                {roleCan(role, permission) ? '✓ yes' : '— no'}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
