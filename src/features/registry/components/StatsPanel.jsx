import { memo } from 'react';
import { RiskByCountryChart } from './RiskByCountryChart';
import PropTypes from 'prop-types';
import { countRender } from '@/shared/lib/perf';

function Kpi({ label, value }) {
  return (
    <div className="rounded-md border border-slate-200 px-3 py-2 dark:border-slate-800">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-mono text-lg font-semibold">{value}</p>
    </div>
  );
}
Kpi.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.node.isRequired };

/** KPIs + "risky URLs by country" chart for the CURRENT filter result. */
function StatsPanelComponent({ stats, theme }) {
  countRender('StatsPanel');
  const verdict = Object.fromEntries(stats.verdicts.map((v) => [v.name, v.count]));
  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kpi label="Records" value={stats.total} />
        <Kpi label="Fraudulent" value={verdict.fraudulent} />
        <Kpi label="Suspicious" value={verdict.suspicious} />
        <Kpi label="Safe" value={verdict.safe} />
        <Kpi label="Avg risk" value={stats.avgRisk.toFixed(2)} />
        <Kpi label="Median risk" value={stats.medianRisk.toFixed(2)} />
        <Kpi label="SSL issues" value={stats.sslIssues} />
        <Kpi label="Domains < 30 days" value={stats.youngDomains} />
      </div>
      <div>
        <p className="mb-1 text-xs text-slate-500">Risky URLs by country (top 6)</p>
        <RiskByCountryChart data={stats.byCountry} theme={theme} />
      </div>
    </div>
  );
}

const countShape = PropTypes.arrayOf(
  PropTypes.shape({ name: PropTypes.string.isRequired, count: PropTypes.number.isRequired }),
);

StatsPanelComponent.propTypes = {
  stats: PropTypes.shape({
    total: PropTypes.number.isRequired,
    avgRisk: PropTypes.number.isRequired,
    medianRisk: PropTypes.number.isRequired,
    verdicts: countShape.isRequired,
    byCountry: countShape.isRequired,
    sslIssues: PropTypes.number.isRequired,
    youngDomains: PropTypes.number.isRequired,
  }).isRequired,
  theme: PropTypes.oneOf(['light', 'dark']).isRequired,
};

// OPTIMIZATION (React.memo): the panel re-renders only when stats or theme change.
export const StatsPanel = memo(StatsPanelComponent);
