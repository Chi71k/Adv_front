import { roleCan } from '@/shared/lib/permissions';

// Selectors are the only way other code reads auth state (state shape stays private).
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.token && state.auth.user);
export const selectCurrentRole = (state) => state.auth.user?.role;
export const selectCan = (state, permission) => roleCan(selectCurrentRole(state), permission);
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;
