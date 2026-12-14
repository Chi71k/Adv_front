import { useEffect } from 'react';
import PropTypes from 'prop-types';
import { notificationShape } from './propTypes';

const TONE = {
  warning: 'border-amber-400 bg-amber-50 dark:bg-amber-950',
  danger: 'border-red-500 bg-red-50 dark:bg-red-950',
};

/** Auto-dismisses after `duration` ms; role="status" announces it to screen readers. */
export function Toast({ notification, onDismiss, duration = 5000 }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(notification.id), duration);
    return () => clearTimeout(timer);
  }, [notification.id, onDismiss, duration]);

  return (
    <div
      role="status"
      className={`flex w-80 items-start justify-between gap-2 rounded-md border-l-4 p-3 text-sm shadow-lg ${TONE[notification.severity]}`}
    >
      <div>
        <p className="font-semibold">{notification.title}</p>
        <p>{notification.message}</p>
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(notification.id)}
        className="text-slate-500 hover:text-slate-800"
      >
        ✕
      </button>
    </div>
  );
}

Toast.propTypes = {
  notification: notificationShape.isRequired,
  onDismiss: PropTypes.func.isRequired,
  duration: PropTypes.number,
};
