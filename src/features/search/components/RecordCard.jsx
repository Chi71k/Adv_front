import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Badge, Card } from '@/shared/ui';
import { FEATURE_LABELS } from '@/shared/lib/constants';
import { formatDate, formatScore } from '@/shared/lib/format';
import { RISK_TONE } from '@/shared/lib/risk';
import { recordShape } from './recordShape';

export function RecordCard({ record, closeTo }) {
  const fields = [
    ['Risk', formatScore(record.riskScore)],
    ['Category', record.category],
    ['Country', record.country],
    ['Registrar', record.registrar],
    ['SSL', record.ssl],
    ['Domain age', `${record.domainAgeDays} days`],
    ['Last scanned', formatDate(record.lastScanned)],
  ];
  return (
    <Card
      title={`Record ${record.id}`}
      actions={
        <Link to={closeTo} aria-label="Close record" className="px-2 text-slate-500">
          ✕
        </Link>
      }
    >
      <p className="mb-3 break-all font-mono text-sm">{record.url}</p>
      <Badge tone={RISK_TONE[record.verdict]}>{record.verdict}</Badge>
      <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
        {fields.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-slate-500">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mb-1 mt-4 text-sm font-semibold">Why this verdict</h3>
      <ul className="list-inside list-disc text-sm">
        {record.triggered.length === 0 && <li>No risk indicators</li>}
        {record.triggered.map((key) => (
          <li key={key}>{FEATURE_LABELS[key] ?? key}</li>
        ))}
      </ul>
    </Card>
  );
}

RecordCard.propTypes = { record: recordShape.isRequired, closeTo: PropTypes.string.isRequired };
