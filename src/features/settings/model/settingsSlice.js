// Settings that influence BUSINESS LOGIC live in Redux (the auto-case listener reads them).
// Pure UI preferences (theme, density) live in ThemeContext instead - see shared/context.
import { createSlice } from '@reduxjs/toolkit';
import { readJson } from '@/shared/lib/storage';

export const SETTINGS_STORAGE_KEY = 'settings';
export const DEFAULT_SETTINGS = Object.freeze({ riskThreshold: 0.7 });

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { ...DEFAULT_SETTINGS, ...readJson(SETTINGS_STORAGE_KEY, {}) },
  reducers: {
    riskThresholdChanged: (state, action) => {
      // clamp to [0, 1] so the state can never become invalid
      state.riskThreshold = Math.min(1, Math.max(0, Number(action.payload)));
    },
    settingsReset: () => ({ ...DEFAULT_SETTINGS }),
  },
});

export const { riskThresholdChanged, settingsReset } = settingsSlice.actions;
export const selectRiskThreshold = (state) => state.settings.riskThreshold;
export default settingsSlice.reducer;
