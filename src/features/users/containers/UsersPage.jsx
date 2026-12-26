import { Card, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { useUsers } from '../hooks/useUsers';
import { UsersTable } from '../components/UsersTable';

export default function UsersPage() {
  const { items, list, mutation, currentUserId, retry, changeRole } = useUsers();
  const { isError } = useAsyncStatus(list.status);
  const saving = useAsyncStatus(mutation.status);

  if (isError) return <ErrorState message={list.error} onRetry={retry} />;
  if (items.length === 0) return <Spinner label="Loading users…" />;

  return (
    <Card title={`Users (${items.length})`}>
      {saving.isError && <ErrorState message={mutation.error} />}
      <UsersTable
        users={items}
        currentUserId={currentUserId}
        busy={saving.isLoading}
        onChangeRole={changeRole}
      />
    </Card>
  );
}
