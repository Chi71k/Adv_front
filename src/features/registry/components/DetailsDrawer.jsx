import PropTypes from 'prop-types';
import { Badge, Button } from '@/shared/ui';
import { formatDate } from '@/shared/lib/format';
import { SSL_TONE, VERDICT_TONE } from './columns';
import { recordShape } from './propTypes';

const FEATURE_LABELS = {
  longUrl: 'URL longer than 75 characters',
  noHttps: 'No HTTPS',
  ipHost: 'IP address instead of domain',
  atSymbol: '"@" symbol in URL',
  manyHyphensOrSubdomains: 'Many hyphens or subdomains',
  suspiciousTld: 'Suspicious TLD',
  keywords: 'Sensitive keywords',
  typosquatting: 'Looks like a known brand',
};

/** Side panel with the full record and the triggered ML features. */
export function DetailsDrawer({ record, onClose }) {
  const fields = [
    ['Host', record.host],
    ['Category', record.category],
    ['Country', record.country],
    ['Registrar', record.registrar],
    ['Domain age', `${record.domainAgeDays} days`],
    ['Source', record.source],
    ['Scans', record.scanCount],
    ['First seen', formatDate(record.firstSeen)],
    ['Last scanned', formatDate(record.lastScanned)],
  ];
  return (
    <aside
      aria-label="Record details"
      className="fixed inset-y-0 right-0 z-30 w-96 overflow-y-auto border-l border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-4 flex items-start justify-between gap-2">
        <h2 className="break-all font-mono text-sm font-semibold">{record.url}</h2>
        <Button variant="ghost" onClick={onClose} aria-label="Close details">
          ✕
        </Button>
      </div>
      <div className="mb-4 flex gap-2">
        <Badge tone={VERDICT_TONE[record.verdict]}>
          {record.verdict} · {record.riskScore.toFixed(2)}
        </Badge>
        <Badge tone={SSL_TONE[record.ssl]}>SSL: {record.ssl}</Badge>
      </div>
      <dl className="grid grid-cols-2 gap-y-2 text-sm">
        {fields.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-slate-500">{label}</dt>
            <dd className="capitalize">{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mb-2 mt-5 text-sm font-semibold">Triggered features</h3>
      {record.triggered.length === 0 ? (
        <p className="text-sm text-slate-500">No risk indicators.</p>
      ) : (
        <ul className="list-inside list-disc text-sm">
          {record.triggered.map((key) => (
            <li key={key}>{FEATURE_LABELS[key] ?? key}</li>
          ))}
        </ul>
      )}
    </aside>
  );
}

DetailsDrawer.propTypes = { record: recordShape.isRequired, onClose: PropTypes.func.isRequired };
