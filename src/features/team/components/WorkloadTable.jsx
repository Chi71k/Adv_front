import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

export function WorkloadTable({ workload }) {
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-slate-500">
        <tr>
          <th className="py-1 font-medium">Name</th>
          <th className="py-1 font-medium">Open cases</th>
          <th className="py-1 font-medium">Closed cases</th>
          <th className="py-1" />
        </tr>
      </thead>
      <tbody>
        {workload.map((row) => (
          <tr key={row.id} className="border-t border-slate-100 dark:border-slate-800">
            <td className="py-2">{row.name}</td>
            <td className="py-2 font-mono">{row.open}</td>
            <td className="py-2 font-mono">{row.closed}</td>
            <td className="py-2 text-right">
              {/* a ready-made filter is just a link, because filters live in the URL */}
              <Link to={`/cases?assignee=${row.id}`} className="text-indigo-600 hover:underline">
                Show cases
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

WorkloadTable.propTypes = {
  workload: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      open: PropTypes.number.isRequired,
      closed: PropTypes.number.isRequired,
    }),
  ).isRequired,
};
