import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Filters stored in the query string: /search?q=kaspi&verdict=fraudulent&page=2
 * The URL is the ONLY place where they live, so refresh, Back and a copied link just work.
 *
 * `parse(searchParams)` turns the text from the URL into safe filter values.
 * `defaults` are not written to the URL, which keeps it short.
 */
export function useUrlFilters(parse, defaults) {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parse(searchParams), [parse, searchParams]);

  // replace: true -> do not add a Browser History entry (used while typing).
  const setFilters = useCallback(
    (changes, { replace = false } = {}) => {
      const next = { ...filters, ...changes };
      const entries = Object.entries(next).filter(([key, value]) => value !== defaults[key]);
      setSearchParams(Object.fromEntries(entries.map(([k, v]) => [k, String(v)])), { replace });
    },
    [filters, defaults, setSearchParams],
  );

  return [filters, setFilters];
}
