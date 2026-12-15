import { useEffect, useMemo } from 'react';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { restoreSession } from '@/features/auth';
import { selectTheme } from '@/features/settings';
import { useAppSelector } from '@/shared/hooks';
import { createRouter } from './router';
import type { AppStore, RootState } from './store';

function ThemeSync() {
  const theme = useAppSelector<RootState, 'light' | 'dark'>(selectTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return null;
}

export function App({ store }: { store: AppStore }) {
  const router = useMemo(() => createRouter(), []);

  useEffect(() => {
    void store.dispatch(restoreSession());
  }, [store]);

  return (
    <Provider store={store}>
      <ThemeSync />
      <RouterProvider router={router} />
    </Provider>
  );
}
