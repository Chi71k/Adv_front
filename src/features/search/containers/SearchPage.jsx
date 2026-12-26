// Layout route /search: search form + results. The selected record is a CHILD route
// (/search/:recordId) rendered in <Outlet/>, so the list stays on the screen.
//
// Data flow:  input -> debounce -> URL -> request -> Redux -> table
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Outlet, useLocation } from 'react-router-dom';
import { Card, EmptyState, ErrorState, Spinner } from '@/shared/ui';
import { useAsyncStatus, useDebouncedInput, useUrlFilters } from '@/shared/hooks';
import { CATEGORIES, DEFAULT_FILTERS, VERDICTS, parseFilters } from '../model/filters';
import { searchRecords, selectSearchList } from '../model/searchSlice';
import { useLatestRequest } from '../hooks/useLatestRequest';
import { SearchForm } from '../components/SearchForm';
import { ResultsTable } from '../components/ResultsTable';
import { Pagination } from '../components/Pagination';

export default function SearchPage() {
  const [filters, setFilters] = useUrlFilters(parseFilters, DEFAULT_FILTERS);
  const { search } = useLocation();

  // Typing replaces the history entry; otherwise Back would go through every word typed.
  const commitQuery = useCallback(
    (q) => setFilters({ q, page: 1 }, { replace: true }),
    [setFilters],
  );
  const [text, setText] = useDebouncedInput(filters.q, commitQuery);

  const retry = useLatestRequest(searchRecords, filters);
  const { data, status, error } = useSelector(selectSearchList);
  const { isError, isSuccess } = useAsyncStatus(status);

  let content;
  if (isError) content = <ErrorState message={error} onRetry={retry} />;
  else if (!isSuccess && data.items.length === 0) content = <Spinner label="Searching…" />;
  else if (data.items.length === 0)
    content = <EmptyState title="Nothing found" description="Try another word or reset filters." />;
  else {
    content = (
      <div aria-busy={!isSuccess} className={isSuccess ? '' : 'opacity-50'}>
        <ResultsTable records={data.items} search={search} />
        <Pagination page={data.page} pages={data.pages} onChange={(page) => setFilters({ page })} />
      </div>
    );
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1fr_22rem]">
      <Card
        title="URL Search"
        actions={
          <span role="status" className="text-sm text-slate-500">
            {isSuccess && `${data.total} found`}
            {!isSuccess && !isError && 'Searching…'}
          </span>
        }
      >
        <SearchForm
          text={text}
          onTextChange={setText}
          filters={filters}
          verdicts={VERDICTS}
          categories={CATEGORIES}
          onFilterChange={(changes) => setFilters({ ...changes, page: 1 })}
          onReset={() => {
            setText('');
            setFilters(DEFAULT_FILTERS);
          }}
        />
        {content}
      </Card>
      <Outlet />
    </div>
  );
}
