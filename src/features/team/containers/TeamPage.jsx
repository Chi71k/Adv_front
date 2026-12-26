// Manager's page: who has how many cases. No own state, everything is derived from `cases`.
import { Card, ErrorState, Spinner } from '@/shared/ui';
import { useWorkload } from '../hooks/useWorkload';
import { WorkloadTable } from '../components/WorkloadTable';

export default function TeamPage() {
  const { workload, error, isReady, retry } = useWorkload();

  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (!isReady) return <Spinner label="Loading team…" />;
  return (
    <Card title="Team workload">
      <WorkloadTable workload={workload} />
    </Card>
  );
}
