// PUBLIC API of the search feature (Assignment 3: reactive server-side search).
import { lazy } from 'react';
export { default as searchReducer } from './model/searchSlice';
export { createSearchApi } from './api/searchApi';
export const SearchPage = lazy(() => import('./containers/SearchPage'));
export const RecordDetails = lazy(() => import('./containers/RecordDetails'));
