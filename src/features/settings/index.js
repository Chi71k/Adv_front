// PUBLIC API of the settings feature.
import { lazy } from 'react';

export { default as settingsReducer, selectRiskThreshold } from './model/settingsSlice';
export { startSettingsPersistence } from './model/persistence';

export const SettingsPage = lazy(() => import('./containers/SettingsPage'));
