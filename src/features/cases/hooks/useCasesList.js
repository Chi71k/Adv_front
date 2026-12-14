import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalysts, fetchCases, filtersChanged } from '../model/casesSlice';
import {
  selectAnalystsById,
  selectCaseFilters,
  selectCasesListState,
  selectFilteredCases,
} from '../model/selectors';

/** List data + filters for the cases queue. Loads cases and analysts once. */
export function useCasesList() {
  const dispatch = useDispatch();
  const { status, error } = useSelector(selectCasesListState);

  useEffect(() => {
    dispatch(fetchCases());
    dispatch(fetchAnalysts());
  }, [dispatch]);

  return {
    cases: useSelector(selectFilteredCases),
    analystsById: useSelector(selectAnalystsById),
    filters: useSelector(selectCaseFilters),
    status,
    error,
    retry: useCallback(() => dispatch(fetchCases()), [dispatch]),
    setFilters: useCallback((changes) => dispatch(filtersChanged(changes)), [dispatch]),
  };
}
