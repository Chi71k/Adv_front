// PUBLIC API of the auth feature. Code outside this folder imports ONLY from here.
import { lazy } from 'react';

// Only what other modules actually use is exported; everything else stays private.
export { default as authReducer, loggedOut, logout, refreshSession } from './model/authSlice';
export {
  selectCan,
  selectCurrentRole,
  selectCurrentUser,
  selectIsAuthenticated,
} from './model/selectors';
export { useCan } from './hooks/useCan';
export { createAuthApi } from './api/authApi';
export { UserMenuContainer as UserMenu } from './containers/UserMenuContainer';

// LoginPage stays EAGER on purpose: it is the first screen of every new session, so making
// it lazy only adds one more request before the first paint. It is tiny (~1.5 KB).
export { default as LoginPage } from './containers/LoginContainer';
// Other pages are lazy (React.lazy): separate chunks, downloaded on first visit.
export const ProfilePage = lazy(() => import('./containers/ProfileContainer'));
