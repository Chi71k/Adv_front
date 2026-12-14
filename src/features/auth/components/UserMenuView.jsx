import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui';

export function UserMenuView({ name, role, onLogout }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <Link to="/profile" className="hover:underline">
        {name} <span className="text-slate-500">({role})</span>
      </Link>
      <Button variant="secondary" size="sm" onClick={onLogout}>
        Log out
      </Button>
    </div>
  );
}

UserMenuView.propTypes = {
  name: PropTypes.string.isRequired,
  role: PropTypes.string.isRequired,
  onLogout: PropTypes.func.isRequired,
};
