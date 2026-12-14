import PropTypes from 'prop-types';
import { useTheme } from '../context/ThemeContext';

/** Surface container. Padding follows the UI density from ThemeContext. */
export function Card({ title, actions, children, className = '' }) {
  const { density } = useTheme();
  const padding = density === 'compact' ? 'p-3' : 'p-5';
  return (
    <section
      className={`rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 ${padding} ${className}`}
    >
      {(title || actions) && (
        <header className="mb-3 flex items-center justify-between gap-2">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

Card.propTypes = {
  title: PropTypes.node,
  actions: PropTypes.node,
  children: PropTypes.node,
  className: PropTypes.string,
};
