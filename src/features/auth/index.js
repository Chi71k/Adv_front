// PUBLIC API of the auth feature. Code outside this folder imports ONLY from here.
// Only what other modules actually use is exported; everything else stays private.
export { default as authReducer } from './model/authSlice';
export { selectIsAuthenticated } from './model/selectors';
export { createAuthApi } from './api/authApi';
export { UserMenuContainer as UserMenu } from './containers/UserMenuContainer';

// BASELINE (Assignment 2): pages are imported eagerly -> everything is in the main bundle.
export { default as LoginPage } from './containers/LoginContainer';
export { default as ProfilePage } from './containers/ProfileContainer';
