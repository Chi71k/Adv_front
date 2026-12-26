// Child route /search/:recordId. The id comes from the URL, so the link can be shared.
import { useSelector } from 'react-redux';
import { useLocation, useParams } from 'react-router-dom';
import { Card, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { fetchRecord, selectSearchRecord } from '../model/searchSlice';
import { useLatestRequest } from '../hooks/useLatestRequest';
import { RecordCard } from '../components/RecordCard';

export default function RecordDetails() {
  const { recordId } = useParams();
  const { search } = useLocation();
  const retry = useLatestRequest(fetchRecord, recordId);
  const { data, status, error } = useSelector(selectSearchRecord);
  const { isError, isSuccess } = useAsyncStatus(status);

  if (isError) {
    return (
      <Card title="Record">
        <ErrorState message={error} onRetry={retry} />
      </Card>
    );
  }
  if (!isSuccess || data.id !== recordId) {
    return (
      <Card title="Record">
        <Spinner label="Loading record…" />
      </Card>
    );
  }
  return <RecordCard record={data} closeTo={`/search${search}`} />;
}
