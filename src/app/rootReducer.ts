import { combineReducers, type UnknownAction } from '@reduxjs/toolkit';
import { authReducer, logout } from '@/features/auth';
import { dashboardReducer } from '@/features/dashboard';
import { notificationsReducer } from '@/features/notifications';
import { settingsReducer } from '@/features/settings';
import { assessmentsReducer } from '@/features/assessments';
import { recordsReducer } from '@/features/records';

const combined = combineReducers({
  auth: authReducer,
  assessments: assessmentsReducer,
  records: recordsReducer,
  dashboard: dashboardReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
});

export type RootState = ReturnType<typeof combined>;

/** After a successful logout every slice is reset except the user's settings. */
export function rootReducer(state: RootState | undefined, action: UnknownAction): RootState {
  if (logout.fulfilled.match(action) && state) {
    const { settings } = state;
    return { ...combined(undefined, action), settings };
  }
  return combined(state, action);
}
