import { useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';
import { selectCurrentRole } from '@/features/auth';
import { roleCan } from '@/shared/lib/permissions';
import { NAV_ITEMS } from './navItems';

const linkClass = ({ isActive }) =>
  `block rounded-md px-3 py-2 text-sm font-medium ${
    isActive
      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  }`;

export function Sidebar() {
  const role = useSelector(selectCurrentRole);
  // Hiding a link is only convenience; the real check is in the router and on the server.
  const items = NAV_ITEMS.filter((item) => !item.permission || roleCan(role, item.permission));
  return (
    <nav
      aria-label="Main"
      className="w-52 shrink-0 border-r border-slate-200 p-3 dark:border-slate-800"
    >
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
