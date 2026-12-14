import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { scanUrl } from '../model/scannerSlice';
import { selectCurrentScan, selectScanState } from '../model/selectors';

/** Scan a URL, retry the last failed scan and read the latest result. */
export function useScanner() {
  const dispatch = useDispatch();
  const { status, error, lastUrl } = useSelector(selectScanState);
  const scan = useCallback((url) => dispatch(scanUrl(url)), [dispatch]);
  return {
    result: useSelector(selectCurrentScan),
    status,
    error,
    scan,
    retry: useCallback(() => lastUrl && scan(lastUrl), [lastUrl, scan]),
  };
}
