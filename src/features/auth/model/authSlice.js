// Business logic of auth: state shape, async login thunk, pure reducers.
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ASYNC_STATUS } from '@/shared/lib/constants';
import { createApiThunk } from '@/shared/lib/createApiThunk';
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

// The saved user (and the role inside it) may be outdated or edited by hand in localStorage,
// so on start the app asks the server who the user really is.
export const refreshSession = createApiThunk(
  'auth/refresh',
  async (api, _arg, { getState }) => {
    const { token } = getState().auth;
    const user = await api.auth.fetchMe();
    if (getState().auth.token === token) authSession.save({ token, user });
    return { token, user };
  },
  { condition: (_arg, { getState }) => Boolean(getState().auth.token) },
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
      })
      .addCase(refreshSession.fulfilled, (state, action) => {
        // ignore the answer if the user signed out or changed while we were waiting
        if (state.token === action.payload.token) state.user = action.payload.user;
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
