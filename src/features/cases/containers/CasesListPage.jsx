// Container for the cases queue: debounced search + filters + table.
import { useEffect, useState } from 'react';
import { Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus, useDebounce } from '@/shared/hooks';
import { useCasesList } from '../hooks/useCasesList';
import { CaseFilters } from '../components/CaseFilters';
import { CasesTable } from '../components/CasesTable';

export default function CasesListPage() {
  const { cases, analystsById, filters, status, error, retry, setFilters } = useCasesList();
  const { isLoading, isError } = useAsyncStatus(status);

  // The input updates instantly; the store (and filtering) only after 300 ms of no typing.
  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 300);
  useEffect(() => {
    setFilters({ search: debouncedSearch });
  }, [debouncedSearch, setFilters]);

  let content;
  if (isLoading) content = <Spinner label="Loading cases…" />;
  else if (isError) content = <ErrorState message={error} onRetry={retry} />;
  else if (cases.length === 0) content = <EmptyState title="No cases match the filters" />;
  else content = <CasesTable cases={cases} analystsById={analystsById} />;

  return (
    <Card title={`Review queue (${cases.length})`}>
      <div className="mb-4">
        <CaseFilters
          status={filters.status}
          risk={filters.risk}
          searchInput={searchInput}
          onSearchInputChange={setSearchInput}
          onFilterChange={setFilters}
        />
      </div>
      {content}
    </Card>
  );
}
