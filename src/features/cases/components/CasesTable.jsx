import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { formatDate, formatScore } from '@/shared/lib/format';
import { CaseStatusBadge } from './CaseStatusBadge';
import { analystShape, caseShape } from './propTypes';

export function CasesTable({ cases, analystsById, backTo }) {
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-slate-500">
        <tr>
          <th className="py-1 font-medium">URL</th>
          <th className="py-1 font-medium">Risk</th>
          <th className="py-1 font-medium">Status</th>
          <th className="py-1 font-medium">Assignee</th>
          <th className="py-1 font-medium">Created</th>
        </tr>
      </thead>
      <tbody>
        {cases.map((c) => (
          <tr key={c.id} className="border-t border-slate-100 dark:border-slate-800">
            <td className="max-w-xs truncate py-1.5 font-mono">
              <Link
                to={`/cases/${c.id}`}
                state={{ backTo }}
                className="text-indigo-600 hover:underline"
                title={c.url}
              >
                {c.url}
              </Link>
            </td>
            <td className="py-1.5 font-mono">{formatScore(c.riskScore)}</td>
            <td className="py-1.5">
              <CaseStatusBadge status={c.status} />
            </td>
            <td className="py-1.5">{analystsById[c.assigneeId]?.name ?? '—'}</td>
            <td className="py-1.5 text-slate-500">{formatDate(c.createdAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

CasesTable.propTypes = {
  cases: PropTypes.arrayOf(caseShape).isRequired,
  analystsById: PropTypes.objectOf(analystShape).isRequired,
  backTo: PropTypes.string, // list URL with filters, used by "Back to queue"
};
