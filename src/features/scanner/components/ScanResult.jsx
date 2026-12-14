import PropTypes from 'prop-types';
import { formatScore } from '@/shared/lib/format';
import { RiskBadge } from './RiskBadge';

const BAR_COLOR = { safe: 'bg-green-500', suspicious: 'bg-amber-500', fraudulent: 'bg-red-600' };

/** Presenter: risk score, label and the list of features that contributed to it. */
export function ScanResult({ scan }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="break-all font-mono text-sm">{scan.url}</span>
        <RiskBadge label={scan.label} />
      </div>
      <div>
        <div className="mb-1 flex justify-between text-sm">
          <span>Risk score</span>
          <span className="font-semibold">{formatScore(scan.riskScore)}</span>
        </div>
        <div
          className="h-3 rounded-full bg-slate-200 dark:bg-slate-800"
          role="meter"
          aria-label="Risk score"
          aria-valuemin={0}
          aria-valuemax={1}
          aria-valuenow={scan.riskScore}
        >
          <div
            className={`h-3 rounded-full ${BAR_COLOR[scan.label]}`}
            style={{ width: `${scan.riskScore * 100}%` }}
          />
        </div>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-slate-500">
          <tr>
            <th className="py-1 font-medium">Feature</th>
            <th className="py-1 text-right font-medium">Contribution</th>
          </tr>
        </thead>
        <tbody>
          {scan.features.map((f) => (
            <tr
              key={f.key}
              className={`border-t border-slate-100 dark:border-slate-800 ${f.triggered ? '' : 'text-slate-400'}`}
            >
              <td className="py-1">
                {f.triggered ? '● ' : '○ '}
                {f.label}
              </td>
              <td className="py-1 text-right font-mono">
                {f.triggered ? `+${formatScore(f.contribution)}` : '0.00'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-slate-500">
        Mock scoring heuristic. In the full system this result comes from the Python ML service.
      </p>
    </div>
  );
}

ScanResult.propTypes = {
  scan: PropTypes.shape({
    url: PropTypes.string.isRequired,
    riskScore: PropTypes.number.isRequired,
    label: PropTypes.string.isRequired,
    features: PropTypes.arrayOf(
      PropTypes.shape({
        key: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
        triggered: PropTypes.bool.isRequired,
        contribution: PropTypes.number.isRequired,
      }),
    ).isRequired,
  }).isRequired,
};
