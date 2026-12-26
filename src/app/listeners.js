// Cross-feature orchestration lives HERE, not inside features (composition root).
// Scenario "scan -> auto-case -> notification -> dashboard":
//   1. scanner dispatches scanUrl -> scanUrl.fulfilled (scanner knows nothing else)
//   2. this listener reads the threshold from settings and dispatches cases/createCase
//   3. notifications reacts to createCase.fulfilled in its extraReducers
//   4. dashboard recomputes KPIs through memoized selectors
// Any feature can be removed by deleting one listener here, not by editing other features.
import { createListenerMiddleware } from '@reduxjs/toolkit';
import { logout } from '@/features/auth';
import { scanUrl } from '@/features/scanner';
import { createCase } from '@/features/cases';
import { selectRiskThreshold, startSettingsPersistence } from '@/features/settings';

export function registerAutoCaseListener(startListening) {
  return startListening({
    actionCreator: scanUrl.fulfilled,
    effect: async (action, listenerApi) => {
      const scan = action.payload;
      const threshold = selectRiskThreshold(listenerApi.getState());
      if (scan.riskScore >= threshold) {
        await listenerApi.dispatch(createCase(scan));
      }
    },
  });
}

/** The server answered 401 to any request: the session is no longer valid -> sign out. */
export function registerSessionExpiredListener(startListening) {
  return startListening({
    predicate: (action) => action.meta?.httpStatus === 401,
    effect: (_action, listenerApi) => {
      listenerApi.dispatch(logout());
    },
  });
}

export function createAppListenerMiddleware() {
  const listener = createListenerMiddleware();
  registerAutoCaseListener(listener.startListening);
  registerSessionExpiredListener(listener.startListening);
  startSettingsPersistence(listener.startListening);
  return listener;
}
