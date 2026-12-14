import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchScanHistory } from '../model/scannerSlice';
import { selectHistoryState, selectRecentScans } from '../model/selectors';

/** Loads scan history once; the thunk `condition` prevents duplicate requests. */
export function useScanHistory() {
  const dispatch = useDispatch();
  const { status, error } = useSelector(selectHistoryState);

  useEffect(() => {
    dispatch(fetchScanHistory());
  }, [dispatch]);

  return {
    items: useSelector(selectRecentScans),
    status,
    error,
    retry: useCallback(() => dispatch(fetchScanHistory()), [dispatch]),
  };
}
