// Index child route of /cases/:caseId. What is shown depends on the user's permissions.
import { useOutletContext } from 'react-router-dom';
import { Card } from '@/shared/ui';
import { useCan } from '@/features/auth';
import { PERMISSIONS } from '@/shared/lib/permissions';
import { getNextStatuses, isClosingStatus } from '../model/workflow';
import { CaseActions } from '../components/CaseActions';

export default function CaseActionsPage() {
  const { caseItem, analysts, changeStatus, assign, busy } = useOutletContext();
  const canClose = useCan(PERMISSIONS.CASE_CLOSE);
  const canAssign = useCan(PERMISSIONS.CASE_ASSIGN);

  const nextStatuses = getNextStatuses(caseItem.status);
  const allowed = nextStatuses.filter((status) => canClose || !isClosingStatus(status));

  return (
    <Card title="Actions">
      <CaseActions
        nextStatuses={allowed}
        needsManager={allowed.length < nextStatuses.length}
        onChangeStatus={changeStatus}
        analysts={analysts}
        assigneeId={caseItem.assigneeId}
        canAssign={canAssign}
        onAssign={assign}
        busy={busy}
      />
    </Card>
  );
}
