// Removes repeated try/catch boilerplate from thunks.
// `request(api, arg, thunkApi)` receives the injected API object (thunk extraArgument),
// and any error is turned into a plain string via rejectWithValue -> state.error.
// The HTTP status goes to action.meta.httpStatus (app/listeners.js signs the user out on 401).
import { createAsyncThunk } from '@reduxjs/toolkit';

export function createApiThunk(type, request, options) {
  return createAsyncThunk(
    type,
    async (arg, thunkApi) => {
      try {
        return await request(thunkApi.extra.api, arg, thunkApi);
      } catch (error) {
        return thunkApi.rejectWithValue(error.message ?? 'Request failed', {
          httpStatus: error.status ?? null,
        });
      }
    },
    options,
  );
}
