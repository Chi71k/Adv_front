// Layout route /cases/:caseId. Loads the case once, shows the summary and tabs;
// the tabs are child routes and receive the data through <Outlet context>.
import { Link, Outlet, useLocation, useParams } from 'react-router-dom';
import { Card, EmptyState, ErrorState, Spinner, TabNav } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { useCaseDetails } from '../hooks/useCaseDetails';
import { CaseSummary } from '../components/CaseSummary';

export default function CaseLayout() {
  const { caseId } = useParams();
  const { state } = useLocation();
  const details = useCaseDetails(caseId);
  const { caseItem, list, mutation, retry } = details;
  const listStatus = useAsyncStatus(list.status);
  const mutationStatus = useAsyncStatus(mutation.status);

  if (!caseItem) {
    if (listStatus.isError) return <ErrorState message={list.error} onRetry={retry} />;
    if (listStatus.isSuccess) return <EmptyState title="Case not found" />;
    return <Spinner label="Loading case…" />;
  }

  const tabs = [
    { to: `/cases/${caseId}`, label: 'Actions', end: true },
    {
      to: `/cases/${caseId}/comments`,
      label: `Comments (${caseItem.comments?.length ?? 0})`,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* state.backTo = the list with the filters the user had before opening the case */}
      <Link to={state?.backTo ?? '/cases'} className="text-sm text-indigo-600 hover:underline">
        ← Back to queue
      </Link>
      <Card title="Case">
        <CaseSummary caseItem={caseItem} />
      </Card>
      {mutationStatus.isError && mutation.error && <ErrorState message={mutation.error} />}
      <TabNav label="Case sections" tabs={tabs} state={state} />
      <Outlet context={{ ...details, busy: mutationStatus.isLoading }} />
    </div>
  );
}
