// User management (Administrator only).
import { createSlice } from '@reduxjs/toolkit';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import { createApiThunk } from '@/shared/lib/createApiThunk';

export const fetchUsers = createApiThunk('users/fetchAll', (api) => api.users.fetchUsers());

export const changeUserRole = createApiThunk('users/changeRole', (api, { id, role }) =>
  api.users.changeRole(id, role),
);

const initialState = {
  items: [],
  list: { status: ASYNC_STATUS.IDLE, error: null },
  mutation: { status: ASYNC_STATUS.IDLE, error: null },
};

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.list = { status: ASYNC_STATUS.LOADING, error: null };
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.list.status = ASYNC_STATUS.SUCCEEDED;
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.list = { status: ASYNC_STATUS.FAILED, error: action.payload };
      })
      .addCase(changeUserRole.pending, (state) => {
        state.mutation = { status: ASYNC_STATUS.LOADING, error: null };
      })
      .addCase(changeUserRole.fulfilled, (state, action) => {
        state.mutation.status = ASYNC_STATUS.SUCCEEDED;
        state.items = state.items.map((u) => (u.id === action.payload.id ? action.payload : u));
      })
      .addCase(changeUserRole.rejected, (state, action) => {
        state.mutation = { status: ASYNC_STATUS.FAILED, error: action.payload };
      });
  },
});

export const selectUsers = (state) => state.users;
export default usersSlice.reducer;
