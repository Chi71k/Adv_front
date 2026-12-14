// Side effect (localStorage) is handled by a listener, so reducers stay pure.
import { isAnyOf } from '@reduxjs/toolkit';
import { writeJson } from '@/shared/lib/storage';
import { SETTINGS_STORAGE_KEY, riskThresholdChanged, settingsReset } from './settingsSlice';

export function startSettingsPersistence(startListening) {
  return startListening({
    matcher: isAnyOf(riskThresholdChanged, settingsReset),
    effect: (_action, api) => writeJson(SETTINGS_STORAGE_KEY, api.getState().settings),
  });
}
