// PUBLIC API of the registry feature (Assignment 2: data-intensive grid, 5000 records).
import { lazy } from 'react';
export { default as registryReducer, fetchRegistry } from './model/registrySlice';
export * from './model/selectors';
export { createRegistryApi } from './api/registryApi';
// OPTIMIZATION (route-level code splitting): the page is a separate chunk.
export const RegistryPage = lazy(() => import('./containers/RegistryPage'));
