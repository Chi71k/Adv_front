// PUBLIC API of the cases feature.
import { lazy } from 'react';
export {
  default as casesReducer,
  fetchAnalysts,
  fetchCases,
  createCase,
  changeCaseStatus,
} from './model/casesSlice';
export {
  selectAllCases,
  selectAnalystsRequest,
  selectCasesListState,
  selectOpenCasesCount,
  selectWorkload,
} from './model/selectors';
export { createCasesApi } from './api/casesApi';

export const CasesListPage = lazy(() => import('./containers/CasesListPage'));
export const CaseLayout = lazy(() => import('./containers/CaseLayout'));
export const CaseActionsPage = lazy(() => import('./containers/CaseActionsPage'));
export const CaseCommentsPage = lazy(() => import('./containers/CaseCommentsPage'));
