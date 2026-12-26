// Container for the cases queue: debounced search + filters from the URL + table.
import { useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus, useDebouncedInput, useUrlFilters } from '@/shared/hooks';
import { useCasesList } from '../hooks/useCasesList';
import { DEFAULT_FILTERS, parseFilters } from '../model/filters';
import { CaseFilters } from '../components/CaseFilters';
import { CasesTable } from '../components/CasesTable';

export default function CasesListPage() {
  const [filters, setFilters] = useUrlFilters(parseFilters, DEFAULT_FILTERS);
  const { cases, analysts, analystsById, status, error, retry } = useCasesList(filters);
  const { isError, isSuccess } = useAsyncStatus(status);
  const { pathname, search } = useLocation();

  const commitQuery = useCallback((q) => setFilters({ q }, { replace: true }), [setFilters]);
  const [text, setText] = useDebouncedInput(filters.q, commitQuery);

  let content;
  if (isError) content = <ErrorState message={error} onRetry={retry} />;
  else if (!isSuccess) content = <Spinner label="Loading cases…" />;
  else if (cases.length === 0) content = <EmptyState title="No cases match the filters" />;
  else {
    content = (
      <CasesTable cases={cases} analystsById={analystsById} backTo={`${pathname}${search}`} />
    );
  }

  return (
    <Card title={`Review queue (${cases.length})`}>
      <div className="mb-4">
        <CaseFilters
          filters={filters}
          analysts={analysts}
          searchInput={text}
          onSearchInputChange={setText}
          onFilterChange={setFilters}
        />
      </div>
      {content}
    </Card>
  );
}
