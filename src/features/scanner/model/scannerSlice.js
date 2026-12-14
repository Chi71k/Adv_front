// Scanner business logic: scan a URL and keep the scan history.
// Two independent async operations, each with the unified { status, error } shape.
import { createSlice } from '@reduxjs/toolkit';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import { createApiThunk } from '@/shared/lib/createApiThunk';

// Thunks get the API from extraArgument (DI) - see shared/lib/createApiThunk.js.
export const scanUrl = createApiThunk('scanner/scanUrl', (api, url) => api.scanner.scanUrl(url));

export const fetchScanHistory = createApiThunk(
  'scanner/fetchHistory',
  (api) => api.scanner.fetchScans(),
  {
    // Skip if a request is already running or data is loaded (idle/failed may (re)load).
    condition: (_, { getState }) => {
      const { status } = getState().scanner.history;
      return status !== ASYNC_STATUS.LOADING && status !== ASYNC_STATUS.SUCCEEDED;
    },
  },
);

const initialState = {
  items: [], // all scans, newest first (dashboard computes statistics from this list)
  history: { status: ASYNC_STATUS.IDLE, error: null },
  scan: { status: ASYNC_STATUS.IDLE, error: null, currentId: null, lastUrl: null },
};

const scannerSlice = createSlice({
  name: 'scanner',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(scanUrl.pending, (state, action) => {
        state.scan.status = ASYNC_STATUS.LOADING;
        state.scan.error = null;
        state.scan.lastUrl = action.meta.arg; // lets the UI retry a failed scan
      })
      .addCase(scanUrl.fulfilled, (state, action) => {
        state.scan.status = ASYNC_STATUS.SUCCEEDED;
        state.scan.currentId = action.payload.id;
        state.items.unshift(action.payload); // Immer makes this an immutable update
      })
      .addCase(scanUrl.rejected, (state, action) => {
        state.scan.status = ASYNC_STATUS.FAILED;
        state.scan.error = action.payload ?? 'Scan failed';
      })
      .addCase(fetchScanHistory.pending, (state) => {
        state.history.status = ASYNC_STATUS.LOADING;
        state.history.error = null;
      })
      .addCase(fetchScanHistory.fulfilled, (state, action) => {
        state.history.status = ASYNC_STATUS.SUCCEEDED;
        // keep scans made while the history request was in flight
        const known = new Set(action.payload.map((s) => s.id));
        state.items = [...state.items.filter((s) => !known.has(s.id)), ...action.payload];
      })
      .addCase(fetchScanHistory.rejected, (state, action) => {
        state.history.status = ASYNC_STATUS.FAILED;
        state.history.error = action.payload ?? 'Could not load history';
      });
  },
});

export default scannerSlice.reducer;
