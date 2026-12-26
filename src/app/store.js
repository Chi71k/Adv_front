// Store factory: the same function builds the real store and isolated stores for tests.
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { api as defaultApi } from './api';
import { createAppListenerMiddleware } from './listeners';
import { authReducer, loggedOut } from '@/features/auth';
import { scannerReducer } from '@/features/scanner';
import { casesReducer } from '@/features/cases';
import { notificationsReducer } from '@/features/notifications';
import { settingsReducer } from '@/features/settings';
import { registryReducer } from '@/features/registry';
import { searchReducer } from '@/features/search';
import { usersReducer } from '@/features/users';

// Root reducer = one key per feature. Each feature owns its slice of state.
const featuresReducer = combineReducers({
  auth: authReducer,
  scanner: scannerReducer,
  cases: casesReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
  registry: registryReducer,
  search: searchReducer,
  users: usersReducer,
});

// On sign-out all loaded data is dropped, so the next user of this browser never sees
// what the previous one (for example an administrator) had loaded.
function reducer(state, action) {
  if (loggedOut.match(action) && state) {
    return featuresReducer({ auth: state.auth, settings: state.settings }, action);
  }
  return featuresReducer(state, action);
}

export function setupStore({ api = defaultApi, preloadedState } = {}) {
  const listener = createAppListenerMiddleware();
  return configureStore({
    reducer,
    preloadedState,
    middleware: (getDefault) =>
      getDefault({
        // DI: every thunk receives { api } as its third argument instead of importing it.
        thunk: { extraArgument: { api } },
      }).prepend(listener.middleware),
  });
}

export const store = setupStore();
