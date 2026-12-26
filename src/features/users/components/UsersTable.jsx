import PropTypes from 'prop-types';
import { formatDate } from '@/shared/lib/format';
import { ROLE_LABELS } from '@/shared/lib/permissions';

export function UsersTable({ users, currentUserId, busy, onChangeRole }) {
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-slate-500">
        <tr>
          <th className="py-1 font-medium">Name</th>
          <th className="py-1 font-medium">Email</th>
          <th className="py-1 font-medium">Registered</th>
          <th className="py-1 font-medium">Role</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => {
          const isMe = user.id === currentUserId;
          return (
            <tr key={user.id} className="border-t border-slate-100 dark:border-slate-800">
              <td className="py-2">
                {user.name} {isMe && <span className="text-slate-500">(you)</span>}
              </td>
              <td className="py-2">{user.email}</td>
              <td className="py-2 text-slate-500">{formatDate(user.createdAt)}</td>
              <td className="py-2">
                <select
                  aria-label={`Role of ${user.name}`}
                  value={user.role}
                  disabled={busy || isMe}
                  onChange={(e) => onChangeRole(user.id, e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900"
                >
                  {Object.entries(ROLE_LABELS).map(([role, label]) => (
                    <option key={role} value={role}>
                      {label}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

UsersTable.propTypes = {
  users: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      email: PropTypes.string.isRequired,
      role: PropTypes.string.isRequired,
    }),
  ).isRequired,
  currentUserId: PropTypes.string,
  busy: PropTypes.bool,
  onChangeRole: PropTypes.func.isRequired,
};
