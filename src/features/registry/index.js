// PUBLIC API of the registry feature (Assignment 2: data-intensive grid, 5000 records).
export { default as registryReducer, fetchRegistry } from './model/registrySlice';
export * from './model/selectors';
export { createRegistryApi } from './api/registryApi';
