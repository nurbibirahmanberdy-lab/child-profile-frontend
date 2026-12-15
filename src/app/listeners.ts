import { createListenerMiddleware, isAnyOf, type ThunkDispatch, type UnknownAction } from '@reduxjs/toolkit';
import type { StorageService } from '@/core/storage';
import { login } from '@/features/auth';
import { fetchAnalytics } from '@/features/dashboard';
import { notificationAdded } from '@/features/notifications';
import { simulateErrorsChanged, themeChanged } from '@/features/settings';
import { changeAssessmentStatus, createAssessment, removeAssessment, STATUS_LABELS } from '@/features/assessments';
import type { RuntimeFlags } from '@/infrastructure/mock';
import type { RootState } from './rootReducer';
import type { Services } from './services';

type AppDispatch = ThunkDispatch<RootState, Services, UnknownAction>;

export const SETTINGS_KEY = 'settings';

/**
 * Cross-feature communication lives HERE and only here.
 * Features publish events (Redux actions); this module reacts to them.
 * Example: "assessment created" -> notification + dashboard refresh,
 * without assessments, notifications and dashboard importing one another.
 */
export function createAppListeners(deps: { flags: RuntimeFlags; storage: StorageService }) {
  const listener = createListenerMiddleware();
  const start = listener.startListening.withTypes<RootState, AppDispatch>();
  const notify = (level: 'info' | 'success' | 'error', message: string) => notificationAdded({ level, message });

  start({
    actionCreator: simulateErrorsChanged,
    effect: (action) => {
      deps.flags.simulateErrors = action.payload;
    },
  });

  start({
    matcher: isAnyOf(themeChanged, simulateErrorsChanged),
    effect: (_action, api) => {
      deps.storage.set(SETTINGS_KEY, api.getState().settings);
    },
  });

  start({
    actionCreator: login.fulfilled,
    effect: (action, api) => {
      api.dispatch(notify('success', `Welcome back, ${action.payload.name}.`));
    },
  });

  start({
    actionCreator: createAssessment.fulfilled,
    effect: (action, api) => {
      api.dispatch(notify('success', `Case ${action.payload.childCode} added.`));
      void api.dispatch(fetchAnalytics());
    },
  });

  start({
    actionCreator: changeAssessmentStatus.fulfilled,
    effect: (action, api) => {
      api.dispatch(notify('info', `Case ${action.payload.childCode}: ${STATUS_LABELS[action.payload.status].toLowerCase()}.`));
      void api.dispatch(fetchAnalytics());
    },
  });

  start({
    actionCreator: removeAssessment.fulfilled,
    effect: (_action, api) => {
      api.dispatch(notify('info', 'Case removed.'));
      void api.dispatch(fetchAnalytics());
    },
  });

  for (const thunk of [createAssessment, changeAssessmentStatus, removeAssessment]) {
    start({
      actionCreator: thunk.rejected,
      effect: (action, api) => {
        api.dispatch(notify('error', `Case action failed: ${String(action.payload ?? action.error.message)}`));
      },
    });
  }

  return listener.middleware;
}
