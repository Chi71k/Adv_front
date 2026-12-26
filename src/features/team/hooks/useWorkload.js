import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAnalysts,
  fetchCases,
  selectAnalystsRequest,
  selectCasesListState,
  selectWorkload,
} from '@/features/cases';
import { ASYNC_STATUS } from '@/shared/lib/constants';

/** The page needs TWO requests (cases and people), which may finish in any order. */
export function useWorkload() {
  const dispatch = useDispatch();
  const load = useCallback(() => {
    dispatch(fetchCases());
    dispatch(fetchAnalysts());
  }, [dispatch]);
  useEffect(load, [load]);

  const requests = [useSelector(selectCasesListState), useSelector(selectAnalystsRequest)];
  return {
    workload: useSelector(selectWorkload),
    error: requests.find((r) => r.status === ASYNC_STATUS.FAILED)?.error ?? null,
    isReady: requests.every((r) => r.status === ASYNC_STATUS.SUCCEEDED),
    retry: load,
  };
}
