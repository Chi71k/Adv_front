// PUBLIC API of the auth feature. Code outside this folder imports ONLY from here.
import { lazy } from 'react';

// Only what other modules actually use is exported; everything else stays private.
export { default as authReducer } from './model/authSlice';
export { selectIsAuthenticated } from './model/selectors';
export { createAuthApi } from './api/authApi';
export { UserMenuContainer as UserMenu } from './containers/UserMenuContainer';

// Pages are lazy: their code is downloaded only when the route is opened.
export const LoginPage = lazy(() => import('./containers/LoginContainer'));
export const ProfilePage = lazy(() => import('./containers/ProfileContainer'));
