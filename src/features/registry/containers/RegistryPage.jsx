// URL Registry page (Assignment 2) - OPTIMIZED implementation.
// Problems of the baseline (git tag v1-baseline) and how they are fixed here:
//   - a 1-second timer in this component re-rendered all rows -> moved into <LastUpdated>
//   - filter / sort / statistics recomputed on every render     -> useMemo
//   - new inline callbacks for every row on every render         -> useCallback
//   - every row re-rendered on any change                        -> React.memo (components/)
//   - all 5000 rows in the DOM                                   -> react-window (RegistryTable)
import { Profiler, useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { useTheme } from '@/shared/context/ThemeContext';
import { mark, onRenderCallback } from '@/shared/lib/perf';
import { useRegistry } from '../hooks/useRegistry';
import { DEFAULT_FILTERS, DEFAULT_SORT } from '../model/columns';
import {
  computeStats,
  distinctValues,
  filterRecords,
  sortRecords,
  toCsv,
} from '../model/registryQuery';
import { RegistryToolbar } from '../components/RegistryToolbar';
import { StatsPanel } from '../components/StatsPanel';
import { RegistryTable } from '../components/RegistryTable';
import { LastUpdated } from '../components/LastUpdated';
import { DetailsDrawer } from '../components/DetailsDrawer';

function downloadCsv(records) {
  const blob = new Blob([toCsv(records)], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'fraudshield-registry.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function RegistryPage() {
  const { records, status, error, loadedAt, retry } = useRegistry();
  const { isLoading, isError } = useAsyncStatus(status);
  const { theme } = useTheme();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    if (records.length) mark('registry:rendered');
  }, [records.length]);

  // OPTIMIZATION (useMemo): derived data is recomputed only when its inputs change.
  // Typing in the search box no longer re-sorts when the sort did not change, toggling a
  // checkbox no longer re-filters/re-sorts/re-aggregates 5000 records, etc.
  const countries = useMemo(() => distinctValues(records, 'country'), [records]);
  const categories = useMemo(() => distinctValues(records, 'category'), [records]);
  const filtered = useMemo(() => filterRecords(records, filters), [records, filters]);
  const rows = useMemo(() => sortRecords(filtered, sort), [filtered, sort]);
  const stats = useMemo(
    () => computeStats(filtered, { countries, categories }),
    [filtered, countries, categories],
  );
  const openRecord = useMemo(() => records.find((r) => r.id === openId), [records, openId]);

  // OPTIMIZATION (useCallback): handlers keep the same identity between renders, so the
  // memoized children (toolbar, table, rows) see equal props and can skip re-rendering.
  // Functional setState (prev => next) removes the dependency on the current state value.
  const handleFiltersChange = useCallback((patch) => setFilters((f) => ({ ...f, ...patch })), []);
  const handleFiltersReset = useCallback(() => setFilters(DEFAULT_FILTERS), []);
  const handleSort = useCallback(
    (key) => setSort((s) => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : 'desc' })),
    [],
  );
  const handleToggleRow = useCallback((id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);
  const handleToggleAll = useCallback((visible) => {
    setSelectedIds((prev) =>
      visible.every((r) => prev.has(r.id)) ? new Set() : new Set(visible.map((r) => r.id)),
    );
  }, []);
  const handleCloseDetails = useCallback(() => setOpenId(null), []);

  if (isError) return <ErrorState message={error} onRetry={retry} />;
  if (isLoading || records.length === 0) return <Spinner label="Loading registry…" />;

  return (
    <Profiler id="RegistryPage" onRender={onRenderCallback}>
      <div className="flex flex-col gap-4">
        <Card
          title={`URL Registry (${rows.length} of ${records.length})`}
          actions={<LastUpdated since={loadedAt} />}
        >
          <StatsPanel stats={stats} theme={theme} />
        </Card>
        <Card
          title="Records"
          actions={
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">Selected: {selectedIds.size}</span>
              <Button
                size="sm"
                variant="secondary"
                disabled={selectedIds.size === 0}
                // computed on demand, not on every render
                onClick={() => downloadCsv(records.filter((r) => selectedIds.has(r.id)))}
              >
                Export CSV
              </Button>
            </div>
          }
        >
          <div className="mb-4">
            <RegistryToolbar
              filters={filters}
              categories={categories}
              countries={countries}
              onChange={handleFiltersChange}
              onReset={handleFiltersReset}
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState title="No records match the filters" />
          ) : (
            <RegistryTable
              rows={rows}
              selectedIds={selectedIds}
              sort={sort}
              onSort={handleSort}
              onToggleRow={handleToggleRow}
              onToggleAll={handleToggleAll}
              onOpen={setOpenId}
            />
          )}
        </Card>
        {openRecord && <DetailsDrawer record={openRecord} onClose={handleCloseDetails} />}
      </div>
    </Profiler>
  );
}
