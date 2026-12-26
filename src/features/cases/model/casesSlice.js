// Cases business logic. Cases are NORMALIZED with createEntityAdapter:
// state = { ids: [...], entities: { [id]: case } } -> O(1) lookup and no duplicated objects.
import { createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import { createApiThunk } from '@/shared/lib/createApiThunk';
import { canTransition, caseFromScan } from './workflow';

export const casesAdapter = createEntityAdapter({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt), // newest first
});

export const fetchCases = createApiThunk('cases/fetchAll', (api) => api.cases.fetchCases(), {
  condition: (_, { getState }) => {
    const { status } = getState().cases.list;
    return status !== ASYNC_STATUS.LOADING && status !== ASYNC_STATUS.SUCCEEDED;
  },
});

export const fetchAnalysts = createApiThunk('cases/fetchAnalysts', (api) =>
  api.cases.fetchAnalysts(),
);

/** Creates a case from a scan result. Dispatched by app/listeners.js, not by the scanner. */
export const createCase = createApiThunk('cases/create', (api, scan) =>
  api.cases.createCase(caseFromScan(scan)),
);

export const changeCaseStatus = createApiThunk(
  'cases/changeStatus',
  (api, { id, status }) => api.cases.updateCase(id, { status }),
  {
    // Business rule enforced before any request: only allowed workflow transitions.
    condition: ({ id, status }, { getState }) =>
      canTransition(getState().cases.entities[id]?.status, status),
  },
);

export const assignCase = createApiThunk('cases/assign', (api, { id, assigneeId }) =>
  api.cases.updateCase(id, { assigneeId }),
);

export const addCaseComment = createApiThunk('cases/addComment', (api, { id, text }) =>
  api.cases.addComment(id, text),
);

const initialState = casesAdapter.getInitialState({
  list: { status: ASYNC_STATUS.IDLE, error: null },
  mutation: { status: ASYNC_STATUS.IDLE, error: null },
  analysts: [],
  analystsRequest: { status: ASYNC_STATUS.IDLE, error: null },
});

const mutations = [createCase, changeCaseStatus, assignCase, addCaseComment];

const casesSlice = createSlice({
  name: 'cases',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCases.pending, (state) => {
        state.list = { status: ASYNC_STATUS.LOADING, error: null };
      })
      .addCase(fetchCases.fulfilled, (state, action) => {
        state.list.status = ASYNC_STATUS.SUCCEEDED;
        casesAdapter.upsertMany(state, action.payload);
      })
      .addCase(fetchCases.rejected, (state, action) => {
        state.list = { status: ASYNC_STATUS.FAILED, error: action.payload };
      })
      .addCase(fetchAnalysts.pending, (state) => {
        state.analystsRequest = { status: ASYNC_STATUS.LOADING, error: null };
      })
      .addCase(fetchAnalysts.fulfilled, (state, action) => {
        state.analystsRequest.status = ASYNC_STATUS.SUCCEEDED;
        state.analysts = action.payload;
      })
      .addCase(fetchAnalysts.rejected, (state, action) => {
        state.analystsRequest = { status: ASYNC_STATUS.FAILED, error: action.payload };
      });

    // All write operations share one lifecycle: the server returns the updated case,
    // and the adapter replaces it in the store (single source of truth).
    mutations.forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.mutation = { status: ASYNC_STATUS.LOADING, error: null };
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.mutation.status = ASYNC_STATUS.SUCCEEDED;
          casesAdapter.upsertOne(state, action.payload);
        })
        .addCase(thunk.rejected, (state, action) => {
          state.mutation = { status: ASYNC_STATUS.FAILED, error: action.payload ?? null };
        });
    });
  },
});

export default casesSlice.reducer;
