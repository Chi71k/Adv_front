import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Card } from '@/shared/ui';
import { selectCurrentRole } from '@/features/auth';
import { ROLE_LABELS } from '@/shared/lib/permissions';

export function ForbiddenPage() {
  const role = useSelector(selectCurrentRole);
  return (
    <Card title="403: access denied">
      <p role="alert" className="mb-3 text-sm">
        Your role ({ROLE_LABELS[role] ?? 'unknown'}) does not have access to this page.
      </p>
      <Link to="/" className="text-indigo-600 hover:underline">
        Back to dashboard
      </Link>
    </Card>
  );
}
