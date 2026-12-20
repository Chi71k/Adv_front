import { memo } from 'react';
import PropTypes from 'prop-types';
import { List } from 'react-window';
import { COLUMNS, GRID_MAX_HEIGHT, ROW_HEIGHT } from './columns';
import { RegistryRow } from './RegistryRow';
import { recordShape, sortShape } from './propTypes';

/**
 * Adapter between react-window and our memoized row. Declared at MODULE level so its
 * identity never changes (a component defined inside render would remount every row).
 * react-window passes index/style plus everything from `rowProps`.
 */
function VirtualRow({ index, style, rows, selectedIds, onToggleRow, onOpen }) {
  const record = rows[index];
  return (
    <RegistryRow
      record={record}
      rowIndex={index + 2 /* 1-based, header row is 1 */}
      selected={selectedIds.has(record.id)}
      onToggle={onToggleRow}
      onOpen={onOpen}
      style={style}
    />
  );
}

VirtualRow.propTypes = {
  index: PropTypes.number.isRequired,
  style: PropTypes.object.isRequired,
  rows: PropTypes.arrayOf(recordShape).isRequired,
  selectedIds: PropTypes.instanceOf(Set).isRequired,
  onToggleRow: PropTypes.func.isRequired,
  onOpen: PropTypes.func.isRequired,
};

const ariaSort = (sort, key) =>
  sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';

/**
 * OPTIMIZATION (virtualization, react-window): only the rows inside the viewport
 * (+ a few overscan rows) exist in the DOM, ~25 instead of 5000. Scrolling re-uses
 * them with new `index`/`style`. Rows have a fixed height, so no measuring is needed.
 * The grid is exposed to assistive technology with ARIA table roles.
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
  const height = Math.min(rows.length * ROW_HEIGHT, GRID_MAX_HEIGHT);
  return (
    <div
      role="table"
      aria-label="URL registry"
      aria-rowcount={rows.length + 1}
      className="rounded-md border border-slate-200 dark:border-slate-800"
    >
      <div role="rowgroup">
        <div
          role="row"
          aria-rowindex={1}
          className="flex items-center overflow-hidden bg-slate-50 py-2 text-left [scrollbar-gutter:stable] text-sm text-slate-500 dark:bg-slate-900"
        >
          <div role="columnheader" className="w-8 shrink-0 px-2">
            <input
              type="checkbox"
              aria-label="Select all visible"
              checked={allSelected}
              onChange={() => onToggleAll(rows)}
              className="accent-indigo-600"
            />
          </div>
          {COLUMNS.map((col) => (
            <div
              role="columnheader"
              key={col.key}
              aria-sort={ariaSort(sort, col.key)}
              className={`${col.width} px-2 font-medium`}
            >
              <button
                type="button"
                onClick={() => onSort(col.key)}
                className="hover:text-slate-900 dark:hover:text-slate-100"
              >
                {col.label}
                {sort.key === col.key && (sort.dir === 'asc' ? ' ▲' : ' ▼')}
              </button>
            </div>
          ))}
        </div>
      </div>
      <List
        role="rowgroup"
        data-perf="registry-scroll"
        style={{ height }}
        rowCount={rows.length}
        rowHeight={ROW_HEIGHT}
        rowComponent={VirtualRow}
        rowProps={{ rows, selectedIds, onToggleRow, onOpen }}
        overscanCount={5}
      />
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
