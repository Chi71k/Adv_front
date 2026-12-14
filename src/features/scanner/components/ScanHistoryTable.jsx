import PropTypes from 'prop-types';
import { formatDateTime, formatScore } from '@/shared/lib/format';
import { RiskBadge } from './RiskBadge';

export function ScanHistoryTable({ scans }) {
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-slate-500">
        <tr>
          <th className="py-1 font-medium">URL</th>
          <th className="py-1 font-medium">Score</th>
          <th className="py-1 font-medium">Label</th>
          <th className="py-1 font-medium">Scanned</th>
        </tr>
      </thead>
      <tbody>
        {scans.map((s) => (
          <tr key={s.id} className="border-t border-slate-100 dark:border-slate-800">
            <td className="max-w-xs truncate py-1.5 font-mono" title={s.url}>
              {s.url}
            </td>
            <td className="py-1.5 font-mono">{formatScore(s.riskScore)}</td>
            <td className="py-1.5">
              <RiskBadge label={s.label} />
            </td>
            <td className="py-1.5 text-slate-500">{formatDateTime(s.createdAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

ScanHistoryTable.propTypes = {
  scans: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      url: PropTypes.string.isRequired,
      riskScore: PropTypes.number.isRequired,
      label: PropTypes.string.isRequired,
      createdAt: PropTypes.string.isRequired,
    }),
  ).isRequired,
};
