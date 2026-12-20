// Store factory: the same function builds the real store and isolated stores for tests.
import { configureStore } from '@reduxjs/toolkit';
import { api as defaultApi } from './api';
import { createAppListenerMiddleware } from './listeners';
import { authReducer } from '@/features/auth';
import { scannerReducer } from '@/features/scanner';
import { casesReducer } from '@/features/cases';
import { notificationsReducer } from '@/features/notifications';
import { settingsReducer } from '@/features/settings';
import { registryReducer } from '@/features/registry';

// Root reducer = one key per feature. Each feature owns its slice of state.
const reducer = {
  auth: authReducer,
  scanner: scannerReducer,
  cases: casesReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
  registry: registryReducer,
};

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
