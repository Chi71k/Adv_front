// Container for one case card: summary, workflow actions and comments.
import { Link, useParams } from 'react-router-dom';
import { Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { useCaseDetails } from '../hooks/useCaseDetails';
import { getNextStatuses } from '../model/workflow';
import { CaseSummary } from '../components/CaseSummary';
import { CaseActions } from '../components/CaseActions';
import { CaseComments } from '../components/CaseComments';

export default function CaseDetailsPage() {
  const { caseId } = useParams();
  const {
    caseItem,
    analysts,
    analystsById,
    list,
    mutation,
    retry,
    changeStatus,
    assign,
    addComment,
  } = useCaseDetails(caseId);
  const listStatus = useAsyncStatus(list.status);
  const mutationStatus = useAsyncStatus(mutation.status);

  if (!caseItem) {
    if (listStatus.isError) return <ErrorState message={list.error} onRetry={retry} />;
    if (listStatus.isSuccess) return <EmptyState title="Case not found" />;
    return <Spinner label="Loading case…" />;
  }

  return (
    <div className="flex flex-col gap-4">
      <Link to="/cases" className="text-sm text-indigo-600 hover:underline">
        ← Back to queue
      </Link>
      {mutationStatus.isError && <ErrorState message={mutation.error} />}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Case">
          <CaseSummary caseItem={caseItem} />
        </Card>
        <Card title="Actions">
          <CaseActions
            nextStatuses={getNextStatuses(caseItem.status)}
            onChangeStatus={changeStatus}
            analysts={analysts}
            assigneeId={caseItem.assigneeId}
            onAssign={assign}
            busy={mutationStatus.isLoading}
          />
        </Card>
      </div>
      <Card title="Comments">
        <CaseComments
          comments={caseItem.comments ?? []}
          analystsById={analystsById}
          onAdd={addComment}
          busy={mutationStatus.isLoading}
        />
      </Card>
    </div>
  );
}
