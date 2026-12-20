import { memo } from 'react';
import PropTypes from 'prop-types';
import { Badge } from '@/shared/ui';
import { countRender } from '@/shared/lib/perf';
import { SSL_TONE, VERDICT_TONE } from './columns';
import { recordShape } from './propTypes';

// OPTIMIZED (P7): formatters are created once per module, not once per cell per render.
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });
const numberFormat = new Intl.NumberFormat('en-GB');

/** One grid row. */
function RegistryRowComponent({ record, selected, onToggle, onOpen, style }) {
  countRender('RegistryRow');
  const date = dateFormat.format(new Date(record.lastScanned));
  const age = numberFormat.format(record.domainAgeDays);
  return (
    <tr
      style={style}
      className={`border-t border-slate-100 dark:border-slate-800 ${
        selected ? 'bg-indigo-50 dark:bg-indigo-950/40' : ''
      }`}
    >
      <td className="px-2 py-1.5">
        <input
          type="checkbox"
          aria-label={`Select ${record.url}`}
          checked={selected}
          onChange={() => onToggle(record.id)}
          className="accent-indigo-600"
        />
      </td>
      <td className="max-w-0 truncate px-2 py-1.5 font-mono text-xs">
        <button
          type="button"
          onClick={() => onOpen(record.id)}
          title={record.url}
          className="text-indigo-600 hover:underline"
        >
          {record.url}
        </button>
      </td>
      <td className="px-2 py-1.5">
        <div className="flex items-center gap-2">
          <span className="w-9 font-mono text-xs">{record.riskScore.toFixed(2)}</span>
          <span className="h-1.5 flex-1 rounded bg-slate-200 dark:bg-slate-700">
            <span
              className="block h-1.5 rounded bg-indigo-500"
              style={{ width: `${record.riskScore * 100}%` }}
            />
          </span>
        </div>
      </td>
      <td className="px-2 py-1.5">
        <Badge tone={VERDICT_TONE[record.verdict]}>{record.verdict}</Badge>
      </td>
      <td className="px-2 py-1.5 capitalize">{record.category}</td>
      <td className="px-2 py-1.5">{record.country}</td>
      <td className="px-2 py-1.5">
        <Badge tone={SSL_TONE[record.ssl]}>{record.ssl}</Badge>
      </td>
      <td className="px-2 py-1.5 font-mono text-xs">{age} d</td>
      <td className="px-2 py-1.5 text-slate-500">{date}</td>
    </tr>
  );
}

RegistryRowComponent.propTypes = {
  record: recordShape.isRequired,
  selected: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
  style: PropTypes.object,
};

// OPTIMIZATION (React.memo): skip re-render when props are shallow-equal.
export const RegistryRow = memo(RegistryRowComponent);
