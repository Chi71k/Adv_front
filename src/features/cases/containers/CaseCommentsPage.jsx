// Child route /cases/:caseId/comments.
import { useOutletContext } from 'react-router-dom';
import { Card } from '@/shared/ui';
import { CaseComments } from '../components/CaseComments';

export default function CaseCommentsPage() {
  const { caseItem, analystsById, addComment, busy } = useOutletContext();
  return (
    <Card title="Comments">
      <CaseComments
        comments={caseItem.comments ?? []}
        analystsById={analystsById}
        onAdd={addComment}
        busy={busy}
      />
    </Card>
  );
}
