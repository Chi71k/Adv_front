// PUBLIC API of the dashboard feature. It has no api/ folder and no slice:
// it only derives data from other features through their public selectors.
import { lazy } from 'react';

export const DashboardPage = lazy(() => import('./containers/DashboardPage'));
