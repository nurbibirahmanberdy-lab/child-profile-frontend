import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Theme = 'light' | 'dark';

export interface SettingsState {
  theme: Theme;
  /** Demo switch: makes the mock API fail half of the time to show error handling. */
  simulateErrors: boolean;
}

export const defaultSettings: SettingsState = { theme: 'light', simulateErrors: false };

const settingsSlice = createSlice({
  name: 'settings',
  initialState: defaultSettings,
  reducers: {
    themeChanged: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
    },
    simulateErrorsChanged: (state, action: PayloadAction<boolean>) => {
      state.simulateErrors = action.payload;
    },
  },
});

export const { themeChanged, simulateErrorsChanged } = settingsSlice.actions;
export const settingsReducer = settingsSlice.reducer;
