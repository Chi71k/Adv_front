import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalysts, fetchCases } from '../model/casesSlice';
import {
  selectAnalysts,
  selectAnalystsById,
  selectCasesListState,
  selectFilteredCases,
} from '../model/selectors';

/** Case queue data for the given filters. Loads cases and analysts once. */
export function useCasesList(filters) {
  const dispatch = useDispatch();
  const { status, error } = useSelector(selectCasesListState);

  useEffect(() => {
    dispatch(fetchCases());
    dispatch(fetchAnalysts());
  }, [dispatch]);

  return {
    cases: useSelector((state) => selectFilteredCases(state, filters)),
    analysts: useSelector(selectAnalysts),
    analystsById: useSelector(selectAnalystsById),
    status,
    error,
    retry: useCallback(() => dispatch(fetchCases()), [dispatch]),
  };
}
