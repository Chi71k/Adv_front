// PUBLIC API of the settings feature.
import { lazy } from 'react';
export { default as settingsReducer, selectRiskThreshold } from './model/settingsSlice';
export { startSettingsPersistence } from './model/persistence';

export const SettingsLayout = lazy(() => import('./containers/SettingsLayout'));
export const AppearancePage = lazy(() => import('./containers/AppearancePage'));
export const DetectionPage = lazy(() => import('./containers/DetectionPage'));
