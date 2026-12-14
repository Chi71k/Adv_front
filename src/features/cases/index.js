// PUBLIC API of the cases feature.
import { lazy } from 'react';

export {
  default as casesReducer,
  fetchCases,
  createCase,
  changeCaseStatus,
} from './model/casesSlice';
export { selectAllCases, selectCasesListState, selectOpenCasesCount } from './model/selectors';
export { createCasesApi } from './api/casesApi';

export const CasesListPage = lazy(() => import('./containers/CasesListPage'));
export const CaseDetailsPage = lazy(() => import('./containers/CaseDetailsPage'));
