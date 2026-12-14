import PropTypes from 'prop-types';

export function BellButton({ unreadCount, expanded, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Notifications, ${unreadCount} unread`}
      aria-expanded={expanded}
      aria-haspopup="true"
      className="relative rounded-md p-2 text-lg hover:bg-slate-100 dark:hover:bg-slate-800"
    >
      <span aria-hidden="true">🔔</span>
      {unreadCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 min-w-[1.25rem] rounded-full bg-red-600 px-1 text-center text-xs font-semibold text-white">
          {unreadCount}
        </span>
      )}
    </button>
  );
}

BellButton.propTypes = {
  unreadCount: PropTypes.number.isRequired,
  expanded: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};
