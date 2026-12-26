// PUBLIC API of the users feature (administration, Assignment 3).
import { lazy } from 'react';
export { default as usersReducer } from './model/usersSlice';
export { createUsersApi } from './api/usersApi';
export const AdminLayout = lazy(() => import('./containers/AdminLayout'));
export const UsersPage = lazy(() => import('./containers/UsersPage'));
export const AccessPage = lazy(() => import('./containers/AccessPage'));
