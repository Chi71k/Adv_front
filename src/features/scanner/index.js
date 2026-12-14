// PUBLIC API of the scanner feature.
import { lazy } from 'react';

export { default as scannerReducer, scanUrl, fetchScanHistory } from './model/scannerSlice';
export { selectAllScans, selectHistoryState } from './model/selectors';
export { createScannerApi } from './api/scannerApi';

export const ScannerPage = lazy(() => import('./containers/ScannerPage'));
