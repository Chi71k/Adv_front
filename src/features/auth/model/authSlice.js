// Business logic of auth: state shape, async login thunk, pure reducers.
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import { authSession } from './session';

// The thunk gets the API through extraArgument (DI) - it does not import authApi itself.
export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { extra, rejectWithValue }) => {
    try {
      const session = await extra.api.auth.login(credentials);
      authSession.save(session); // side effects belong in thunks, never in reducers
      return session;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const restored = authSession.load();

const initialState = {
  user: restored.user,
  token: restored.token,
  status: ASYNC_STATUS.IDLE,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut: () => ({ ...initialState, user: null, token: null }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = ASYNC_STATUS.LOADING;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = ASYNC_STATUS.SUCCEEDED;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = ASYNC_STATUS.FAILED;
        state.error = action.payload ?? 'Login failed';
      });
  },
});

export const { loggedOut } = authSlice.actions;

/** Logout = clear persisted session (side effect) + reset state (pure action). */
export const logout = () => (dispatch) => {
  authSession.clear();
  dispatch(loggedOut());
};

export default authSlice.reducer;
