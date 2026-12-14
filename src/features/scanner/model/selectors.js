import { createSelector } from '@reduxjs/toolkit';

export const HISTORY_LIMIT = 10;

export const selectAllScans = (state) => state.scanner.items;
export const selectScanState = (state) => state.scanner.scan;
export const selectHistoryState = (state) => state.scanner.history;

// Memoized: recomputed only when the scans array changes, otherwise returns the same reference
// (so components using it do not re-render for nothing).
export const selectRecentScans = createSelector([selectAllScans], (scans) =>
  scans.slice(0, HISTORY_LIMIT),
);

export const selectCurrentScan = createSelector(
  [selectAllScans, (state) => state.scanner.scan.currentId],
  (scans, id) => scans.find((s) => s.id === id) ?? null,
);
