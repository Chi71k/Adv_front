import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';

const tabClass = ({ isActive }) =>
  `border-b-2 px-3 py-2 text-sm font-medium ${
    isActive
      ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300'
      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
  }`;

/** Tabs of a nested layout: every tab is a child route, so it has its own URL. */
export function TabNav({ label, tabs, state }) {
  return (
    <nav aria-label={label} className="flex gap-1 border-b border-slate-200 dark:border-slate-800">
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end={tab.end} state={state} className={tabClass}>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}

TabNav.propTypes = {
  label: PropTypes.string.isRequired,
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      to: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      end: PropTypes.bool,
    }),
  ).isRequired,
  state: PropTypes.object, // location.state passed along (e.g. "where did I come from")
};
