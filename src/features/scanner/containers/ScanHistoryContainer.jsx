import { Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { useScanHistory } from '../hooks/useScanHistory';
import { HISTORY_LIMIT } from '../model/selectors';
import { ScanHistoryTable } from '../components/ScanHistoryTable';

export function ScanHistoryContainer() {
  const { items, status, error, retry } = useScanHistory();
  const { isLoading, isError } = useAsyncStatus(status);

  let content;
  if (isLoading && items.length === 0) content = <Spinner label="Loading history…" />;
  else if (isError) content = <ErrorState message={error} onRetry={retry} />;
  else if (items.length === 0) content = <EmptyState title="No scans yet" />;
  else content = <ScanHistoryTable scans={items} />;

  return <Card title={`Recent scans (last ${HISTORY_LIMIT})`}>{content}</Card>;
}
