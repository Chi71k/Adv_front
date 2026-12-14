import { Badge } from '@/shared/ui';
import { RISK_TONE } from '@/shared/lib/risk';
import { formatDateTime, formatScore } from '@/shared/lib/format';
import { CaseStatusBadge } from './CaseStatusBadge';
import { caseShape } from './propTypes';

export function CaseSummary({ caseItem }) {
  const rows = [
    [
      'URL',
      <span key="url" className="break-all font-mono">
        {caseItem.url}
      </span>,
    ],
    ['Risk score', formatScore(caseItem.riskScore)],
    [
      'Label',
      <Badge key="label" tone={RISK_TONE[caseItem.label]}>
        {caseItem.label}
      </Badge>,
    ],
    ['Status', <CaseStatusBadge key="status" status={caseItem.status} />],
    ['Created', formatDateTime(caseItem.createdAt)],
  ];
  return (
    <dl className="grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
      {rows.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="text-slate-500">{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

CaseSummary.propTypes = { caseItem: caseShape.isRequired };
