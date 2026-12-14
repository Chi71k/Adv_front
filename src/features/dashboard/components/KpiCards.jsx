import PropTypes from 'prop-types';
import { Card } from '@/shared/ui';
import { formatPercent, formatScore } from '@/shared/lib/format';

export function KpiCards({ kpis }) {
  const items = [
    { label: 'URLs scanned', value: kpis.totalScans },
    { label: 'Fraudulent share', value: formatPercent(kpis.fraudShare) },
    { label: 'Open cases', value: kpis.openCases },
    { label: 'Avg risk score', value: formatScore(kpis.avgRiskScore) },
  ];
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <p className="text-sm text-slate-500">{item.label}</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{item.value}</p>
        </Card>
      ))}
    </div>
  );
}

KpiCards.propTypes = {
  kpis: PropTypes.shape({
    totalScans: PropTypes.number.isRequired,
    fraudShare: PropTypes.number.isRequired,
    openCases: PropTypes.number.isRequired,
    avgRiskScore: PropTypes.number.isRequired,
  }).isRequired,
};
