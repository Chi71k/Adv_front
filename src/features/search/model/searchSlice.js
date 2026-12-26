// Server-side search (Assignment 3). Two protections against race conditions:
//   1. the hook ABORTS the previous request when a new one starts (like RxJS switchMap);
//   2. the reducer accepts an answer only from the LATEST request (requestId check),
//      so an old answer can never overwrite a newer one.
import { createSlice } from '@reduxjs/toolkit';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import { createApiThunk } from '@/shared/lib/createApiThunk';

const { IDLE, LOADING, SUCCEEDED, FAILED } = ASYNC_STATUS;

const keyOf = (filters) => JSON.stringify(filters);

export const searchRecords = createApiThunk(
  'search/records',
  (api, filters, { signal }) => api.search.search(filters, signal),
  {
    // The same results are already on the screen -> no request (e.g. coming back to the page).
    condition: (filters, { getState }) => {
      const { status, key } = getState().search.list;
      return !(status === SUCCEEDED && key === keyOf(filters));
    },
  },
);

export const fetchRecord = createApiThunk(
  'search/record',
  (api, id, { signal }) => api.search.fetchRecord(id, signal),
  {
    condition: (id, { getState }) => {
      const { status, key } = getState().search.record;
      return !(status === SUCCEEDED && key === id);
    },
  },
);

const request = { status: IDLE, error: null, key: null, requestId: null };

const initialState = {
  list: { ...request, data: { items: [], total: 0, page: 1, pages: 1 } },
  record: { ...request, data: null },
};

// Both thunks have the same life cycle: loading -> success / error.
function addRequestCases(builder, thunk, name, toKey) {
  builder
    .addCase(thunk.pending, (state, { meta }) => {
      // `data` is kept: the old results stay visible while the new ones are loading
      Object.assign(state[name], {
        status: LOADING,
        error: null,
        key: toKey(meta.arg),
        requestId: meta.requestId,
      });
    })
    .addCase(thunk.fulfilled, (state, { meta, payload }) => {
      if (state[name].requestId !== meta.requestId) return; // late answer of an old request
      Object.assign(state[name], { status: SUCCEEDED, data: payload });
    })
    .addCase(thunk.rejected, (state, { meta, payload }) => {
      if (state[name].requestId !== meta.requestId || meta.aborted) return; // cancelled, not an error
      Object.assign(state[name], { status: FAILED, error: payload ?? 'Request failed' });
    });
}

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    addRequestCases(builder, searchRecords, 'list', keyOf);
    addRequestCases(builder, fetchRecord, 'record', (id) => id);
  },
});

export const selectSearchList = (state) => state.search.list;
export const selectSearchRecord = (state) => state.search.record;

export default searchSlice.reducer;
