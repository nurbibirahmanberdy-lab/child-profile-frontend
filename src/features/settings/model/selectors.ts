import type { SettingsState } from './settingsSlice';

type WithSettings = { settings: SettingsState };

export const selectTheme = (state: WithSettings) => state.settings.theme;
export const selectSimulateErrors = (state: WithSettings) => state.settings.simulateErrors;
