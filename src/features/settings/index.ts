export { settingsReducer, themeChanged, simulateErrorsChanged, defaultSettings } from './model/settingsSlice';
export type { SettingsState, Theme } from './model/settingsSlice';
export { selectTheme, selectSimulateErrors } from './model/selectors';
