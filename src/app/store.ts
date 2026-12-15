import { configureStore } from '@reduxjs/toolkit';
import type { StorageService } from '@/core/storage';
import { defaultSettings, type SettingsState } from '@/features/settings';
import type { RuntimeFlags } from '@/infrastructure/mock';
import { createAppListeners, SETTINGS_KEY } from './listeners';
import { rootReducer } from './rootReducer';
import type { Services } from './services';

interface StoreDeps {
  services: Services;
  flags: RuntimeFlags;
}

/** Store factory: tests call it with fake services, production with the real container. */
export function createAppStore({ services, flags }: StoreDeps) {
  const settings: SettingsState = { ...defaultSettings, ...(services.storage.get<SettingsState>(SETTINGS_KEY) ?? {}) };
  flags.simulateErrors = settings.simulateErrors;

  return configureStore({
    reducer: rootReducer,
    preloadedState: { ...rootReducer(undefined, { type: '@@childprofile/init' }), settings },
    middleware: (getDefault) =>
      getDefault({ thunk: { extraArgument: services } }).prepend(createAppListeners({ flags, storage: services.storage as StorageService })),
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
export type { RootState } from './rootReducer';
