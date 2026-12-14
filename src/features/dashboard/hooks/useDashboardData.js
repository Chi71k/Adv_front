import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchScanHistory, selectHistoryState } from '@/features/scanner';
import { fetchCases, selectCasesListState } from '@/features/cases';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import {
  selectCaseStatusBreakdown,
  selectDetectionsByDay,
  selectKpis,
  selectRiskHistogram,
  selectTopTlds,
} from '../model/selectors';

/** Combines two independent async sources into one loading/error state for the page. */
function combineStatus(a, b) {
  if (a.status === ASYNC_STATUS.FAILED || b.status === ASYNC_STATUS.FAILED) {
    return { status: ASYNC_STATUS.FAILED, error: a.error || b.error };
  }
  if (a.status === ASYNC_STATUS.SUCCEEDED && b.status === ASYNC_STATUS.SUCCEEDED) {
    return { status: ASYNC_STATUS.SUCCEEDED, error: null };
  }
  return { status: ASYNC_STATUS.LOADING, error: null };
}

export function useDashboardData() {
  const dispatch = useDispatch();
  const load = useCallback(() => {
    dispatch(fetchScanHistory()); // thunk conditions skip already-loaded data
    dispatch(fetchCases());
  }, [dispatch]);

  useEffect(load, [load]);

  const { status, error } = combineStatus(
    useSelector(selectHistoryState),
    useSelector(selectCasesListState),
  );

  return {
    status,
    error,
    retry: load,
    kpis: useSelector(selectKpis),
    detections: useSelector(selectDetectionsByDay),
    histogram: useSelector(selectRiskHistogram),
    tlds: useSelector(selectTopTlds),
    caseStatuses: useSelector(selectCaseStatusBreakdown),
  };
}
