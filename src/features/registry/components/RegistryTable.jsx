import { memo } from 'react';
import PropTypes from 'prop-types';
import { COLUMNS } from './columns';
import { RegistryRow } from './RegistryRow';
import { recordShape, sortShape } from './propTypes';

// A constant object: an inline style={{...}} would be a NEW object every render and
// would defeat React.memo of the row (shallow comparison sees a different reference).
const ROW_STYLE = { height: 40 };

/**
 * Grid that still renders a <tr> for EVERY record (fixed in O6 by virtualization).
 * Rows get stable callbacks that take the record id, so React.memo can skip them.
 */
function RegistryTableComponent({
  rows,
  selectedIds,
  sort,
  onSort,
  onToggleRow,
  onToggleAll,
  onOpen,
}) {
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.has(r.id));
  return (
    <div
      data-perf="registry-scroll"
      className="max-h-[70vh] overflow-auto rounded-md border border-slate-200 dark:border-slate-800"
    >
      <table className="w-full table-fixed text-sm">
        <thead className="sticky top-0 bg-slate-50 text-left text-slate-500 dark:bg-slate-900">
          <tr>
            <th className="w-8 px-2 py-2">
              <input
                type="checkbox"
                aria-label="Select all visible"
                checked={allSelected}
                onChange={() => onToggleAll(rows)}
                className="accent-indigo-600"
              />
            </th>
            {COLUMNS.map((col) => (
              <th key={col.key} className={`${col.width} px-2 py-2 font-medium`}>
                <button
                  type="button"
                  onClick={() => onSort(col.key)}
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                  aria-sort={
                    sort.key === col.key
                      ? sort.dir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  {col.label}
                  {sort.key === col.key && (sort.dir === 'asc' ? ' ▲' : ' ▼')}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((record) => (
            <RegistryRow
              key={record.id}
              record={record}
              selected={selectedIds.has(record.id)}
              onToggle={onToggleRow}
              onOpen={onOpen}
              style={ROW_STYLE}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

RegistryTableComponent.propTypes = {
  rows: PropTypes.arrayOf(recordShape).isRequired,
  selectedIds: PropTypes.instanceOf(Set).isRequired,
  sort: sortShape.isRequired,
  onSort: PropTypes.func.isRequired,
  onToggleRow: PropTypes.func.isRequired,
  onToggleAll: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
};

// OPTIMIZATION (React.memo): skip re-render when props are shallow-equal.
export const RegistryTable = memo(RegistryTableComponent);
