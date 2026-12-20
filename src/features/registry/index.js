// PUBLIC API of the registry feature (Assignment 2: data-intensive grid, 5000 records).
export { default as registryReducer, fetchRegistry } from './model/registrySlice';
export * from './model/selectors';
export { createRegistryApi } from './api/registryApi';
// BASELINE: the page is imported eagerly, so its code (and Recharts) is in the main bundle.
export { default as RegistryPage } from './containers/RegistryPage';
