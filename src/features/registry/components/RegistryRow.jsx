import { memo } from 'react';
import PropTypes from 'prop-types';
import { Badge } from '@/shared/ui';
import { countRender } from '@/shared/lib/perf';
import { COLUMNS, SSL_TONE, VERDICT_TONE } from './columns';
import { recordShape } from './propTypes';

// OPTIMIZED (P7): formatters are created once per module, not once per cell per render.
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });
const numberFormat = new Intl.NumberFormat('en-GB');
const W = Object.fromEntries(COLUMNS.map((c) => [c.key, c.width]));
const CELL = 'truncate px-2';

/**
 * One grid row (div-based, positioned absolutely by react-window via `style`).
 * Handlers receive the record id, so the parent can pass the same function to all rows.
 */
function RegistryRowComponent({ record, selected, onToggle, onOpen, style, rowIndex }) {
  countRender('RegistryRow');
  return (
    <div
      role="row"
      aria-rowindex={rowIndex}
      style={style}
      className={`flex items-center border-t border-slate-100 text-sm dark:border-slate-800 ${
        selected ? 'bg-indigo-50 dark:bg-indigo-950/40' : ''
      }`}
    >
      <div role="cell" className="w-8 shrink-0 px-2">
        <input
          type="checkbox"
          aria-label={`Select ${record.url}`}
          checked={selected}
          onChange={() => onToggle(record.id)}
          className="accent-indigo-600"
        />
      </div>
      <div role="cell" className={`${W.url} ${CELL} font-mono text-xs`}>
        <button
          type="button"
          onClick={() => onOpen(record.id)}
          title={record.url}
          className="max-w-full truncate text-indigo-600 hover:underline"
        >
          {record.url}
        </button>
      </div>
      <div role="cell" className={`${W.riskScore} px-2`}>
        <div className="flex items-center gap-2">
          <span className="w-9 font-mono text-xs">{record.riskScore.toFixed(2)}</span>
          <span className="h-1.5 flex-1 rounded bg-slate-200 dark:bg-slate-700">
            <span
              className="block h-1.5 rounded bg-indigo-500"
              style={{ width: `${record.riskScore * 100}%` }}
            />
          </span>
        </div>
      </div>
      <div role="cell" className={`${W.verdict} ${CELL}`}>
        <Badge tone={VERDICT_TONE[record.verdict]}>{record.verdict}</Badge>
      </div>
      <div role="cell" className={`${W.category} ${CELL} capitalize`}>
        {record.category}
      </div>
      <div role="cell" className={`${W.country} ${CELL}`}>
        {record.country}
      </div>
      <div role="cell" className={`${W.ssl} ${CELL}`}>
        <Badge tone={SSL_TONE[record.ssl]}>{record.ssl}</Badge>
      </div>
      <div role="cell" className={`${W.domainAgeDays} ${CELL} font-mono text-xs`}>
        {numberFormat.format(record.domainAgeDays)} d
      </div>
      <div role="cell" className={`${W.lastScanned} ${CELL} text-slate-500`}>
        {dateFormat.format(new Date(record.lastScanned))}
      </div>
    </div>
  );
}

RegistryRowComponent.propTypes = {
  record: recordShape.isRequired,
  selected: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
  style: PropTypes.object,
  rowIndex: PropTypes.number,
};

// OPTIMIZATION (React.memo): skip re-render when props are shallow-equal.
export const RegistryRow = memo(RegistryRowComponent);
