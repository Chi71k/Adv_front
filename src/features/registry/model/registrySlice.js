// URL Registry state. The registry is a READ-ONLY reference list (thousands of records),
// so it is stored as a plain array: no entity adapter, no per-record updates.
// View state (search, filters, sort, selection) is UI state and lives in the page.
import { createSlice } from '@reduxjs/toolkit';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import { createApiThunk } from '@/shared/lib/createApiThunk';

export const fetchRegistry = createApiThunk(
  'registry/fetchAll',
  (api) => api.registry.fetchRegistry(),
  {
    condition: (_, { getState }) => {
      const { status } = getState().registry;
      return status !== ASYNC_STATUS.LOADING && status !== ASYNC_STATUS.SUCCEEDED;
    },
  },
);

const initialState = { items: [], status: ASYNC_STATUS.IDLE, error: null, loadedAt: null };

const registrySlice = createSlice({
  name: 'registry',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRegistry.pending, (state) => {
        state.status = ASYNC_STATUS.LOADING;
        state.error = null;
      })
      .addCase(fetchRegistry.fulfilled, (state, action) => {
        state.status = ASYNC_STATUS.SUCCEEDED;
        state.items = action.payload;
        state.loadedAt = new Date().toISOString();
      })
      .addCase(fetchRegistry.rejected, (state, action) => {
        state.status = ASYNC_STATUS.FAILED;
        state.error = action.payload ?? 'Failed to load the registry';
      });
  },
});

export default registrySlice.reducer;
