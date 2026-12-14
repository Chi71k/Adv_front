import PropTypes from 'prop-types';

export function EmptyState({ title = 'Nothing here yet', description }) {
  return (
    <div className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
      <p className="font-medium text-slate-700 dark:text-slate-300">{title}</p>
      {description && <p className="mt-1">{description}</p>}
    </div>
  );
}

EmptyState.propTypes = { title: PropTypes.string, description: PropTypes.string };
