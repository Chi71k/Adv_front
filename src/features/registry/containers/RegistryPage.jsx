// URL Registry page (Assignment 2) - BASELINE implementation.
// Intentionally written the "naive" way to have a measurable starting point:
//   P1  every record is rendered as a DOM row (no virtualization)
//   P2  filter + sort + statistics are recomputed in the render body on EVERY render
//   P3  inline callbacks / objects are recreated on every render
//   P4  no React.memo -> any state change re-renders all rows
//   P5  search input drives filtering synchronously on every keystroke
//   P7  rows create Intl formatters per cell (see RegistryRow)
//   P8  a 1-second "updated N s ago" ticker lives in the page state -> whole page
//       (and 5000 rows) re-render every second while the user does nothing
import { Profiler, useEffect, useState } from 'react';
import { Button, Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { useTheme } from '@/shared/context/ThemeContext';
import { isTickerPaused, mark, onRenderCallback } from '@/shared/lib/perf';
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
  const [now, setNow] = useState(Date.now());

  // P8: page-level ticker.
  useEffect(() => {
    const timer = setInterval(() => {
      if (!isTickerPaused()) setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (records.length) mark('registry:rendered');
  }, [records.length]);

  // P2: everything below runs on every render (including every ticker second).
  const countries = distinctValues(records, 'country');
  const categories = distinctValues(records, 'category');
  const filtered = filterRecords(records, filters);
  const rows = sortRecords(filtered, sort);
  const stats = computeStats(filtered, { countries, categories });
  const openRecord = records.find((r) => r.id === openId);
  const selected = records.filter((r) => selectedIds.has(r.id));

  if (isError) return <ErrorState message={error} onRetry={retry} />;
  if (isLoading || records.length === 0) return <Spinner label="Loading registry…" />;

  const secondsAgo = loadedAt ? Math.max(0, Math.round((now - Date.parse(loadedAt)) / 1000)) : 0;

  return (
    <Profiler id="RegistryPage" onRender={onRenderCallback}>
      <div className="flex flex-col gap-4">
        <Card
          title={`URL Registry (${rows.length} of ${records.length})`}
          actions={<span className="text-xs text-slate-500">Updated {secondsAgo}s ago</span>}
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
                onClick={() => downloadCsv(selected)}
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
              onChange={(patch) => setFilters({ ...filters, ...patch })}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
          </div>
          {rows.length === 0 ? (
            <EmptyState title="No records match the filters" />
          ) : (
            <RegistryTable
              rows={rows}
              selectedIds={selectedIds}
              sort={sort}
              onSort={(key) =>
                setSort({ key, dir: sort.key === key && sort.dir === 'desc' ? 'asc' : 'desc' })
              }
              onToggleRow={(id) => {
                const next = new Set(selectedIds);
                if (next.has(id)) next.delete(id);
                else next.add(id);
                setSelectedIds(next);
              }}
              onToggleAll={(visible) => {
                const allOn = visible.every((r) => selectedIds.has(r.id));
                setSelectedIds(allOn ? new Set() : new Set(visible.map((r) => r.id)));
              }}
              onOpen={(id) => setOpenId(id)}
            />
          )}
        </Card>
        {openRecord && <DetailsDrawer record={openRecord} onClose={() => setOpenId(null)} />}
      </div>
    </Profiler>
  );
}
