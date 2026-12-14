import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Button } from '@/shared/ui';
import { formatDateTime } from '@/shared/lib/format';
import { notificationShape } from './propTypes';

export function NotificationList({ items, onItemClick, onMarkAllRead }) {
  return (
    <div className="w-80">
      <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-slate-700">
        <span className="text-sm font-semibold">Notifications</span>
        <Button variant="ghost" size="sm" onClick={onMarkAllRead} disabled={items.length === 0}>
          Mark all read
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="p-4 text-sm text-slate-500">No notifications yet.</p>
      ) : (
        <ul className="max-h-80 overflow-y-auto">
          {items.map((n) => (
            <li key={n.id}>
              <Link
                to={`/cases/${n.caseId}`}
                onClick={() => onItemClick(n.id)}
                className={`block px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 ${n.read ? 'text-slate-500' : ''}`}
              >
                <span className="font-medium">
                  {!n.read && <span aria-label="unread">● </span>}
                  {n.title}
                </span>
                <span className="block">{n.message}</span>
                <span className="block text-xs text-slate-400">{formatDateTime(n.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

NotificationList.propTypes = {
  items: PropTypes.arrayOf(notificationShape).isRequired,
  onItemClick: PropTypes.func.isRequired,
  onMarkAllRead: PropTypes.func.isRequired,
};
