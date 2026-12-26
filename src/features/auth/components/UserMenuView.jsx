import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { ROLE_LABELS } from '@/shared/lib/permissions';

export function UserMenuView({ name, role }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Link to="/profile" className="hover:underline">
        {name} <span className="text-slate-500">· {ROLE_LABELS[role] ?? role}</span>
      </Link>
      <Link
        to="/logout"
        className="rounded-md border border-slate-300 px-2.5 py-1 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
      >
        Log out
      </Link>
    </div>
  );
}

UserMenuView.propTypes = {
  name: PropTypes.string.isRequired,
  role: PropTypes.string.isRequired,
};
