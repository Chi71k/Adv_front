// Container: wires the scan form/result presenters to the store via useScanner.
import { Card, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus } from '@/shared/hooks';
import { useScanner } from '../hooks/useScanner';
import { validateUrl } from '../model/validation';
import { ScanForm } from '../components/ScanForm';
import { ScanResult } from '../components/ScanResult';

export function ScanContainer() {
  const { result, status, error, scan, retry } = useScanner();
  const { isLoading, isError } = useAsyncStatus(status);

  return (
    <Card title="Check a URL">
      <ScanForm onScan={scan} validate={validateUrl} isLoading={isLoading} />
      <div className="mt-4">
        {isLoading && <Spinner label="Analyzing URL…" />}
        {isError && <ErrorState message={error} onRetry={retry} />}
        {!isLoading && !isError && result && <ScanResult scan={result} />}
      </div>
    </Card>
  );
}
