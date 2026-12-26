import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { Badge } from '@/shared/ui';
import { formatScore } from '@/shared/lib/format';
import { RISK_TONE } from '@/shared/lib/risk';
import { recordShape } from './recordShape';

/** `search` (the current ?query) is added to every link, so opening a record keeps the filters. */
export function ResultsTable({ records, search }) {
  return (
    <table className="w-full table-fixed text-sm">
      <thead className="text-left text-slate-500">
        <tr>
          <th className="py-1 font-medium">URL</th>
          <th className="w-32 py-1 font-medium">Verdict</th>
          <th className="w-28 py-1 font-medium">Category</th>
          <th className="w-20 py-1 font-medium">Country</th>
        </tr>
      </thead>
      <tbody>
        {records.map((r) => (
          <tr key={r.id} className="border-t border-slate-100 dark:border-slate-800">
            <td className="truncate py-1.5 pr-3 font-mono">
              <NavLink
                to={{ pathname: `/search/${r.id}`, search }}
                title={r.url}
                className={({ isActive }) =>
                  `text-indigo-600 hover:underline dark:text-indigo-300 ${isActive ? 'font-bold' : ''}`
                }
              >
                {r.url}
              </NavLink>
            </td>
            <td className="py-1.5">
              <Badge tone={RISK_TONE[r.verdict]}>
                {r.verdict} · {formatScore(r.riskScore)}
              </Badge>
            </td>
            <td className="py-1.5">{r.category}</td>
            <td className="py-1.5">{r.country}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

ResultsTable.propTypes = {
  records: PropTypes.arrayOf(recordShape).isRequired,
  search: PropTypes.string.isRequired,
};
