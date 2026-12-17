import { Suspense } from 'react';
import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';
import { selectIsAuthenticated } from '@/features/auth';
import { useAppSelector } from '@/shared/hooks';
import { Spinner } from '@/shared/ui';
import { AppLayout } from './AppLayout';
import { RequireAuth } from './RequireAuth';
import type { RootState } from './rootReducer';

// BASELINE (Assignment 2): every page is imported eagerly, so all code and all libraries
// (including the charting library) are shipped in the single initial bundle.
import { LoginPage, ProfilePage } from '@/features/auth/ui';
import { DashboardPage } from '@/features/dashboard/ui';
import { AssessmentsPage } from '@/features/assessments/ui';
import { NotificationsPage } from '@/features/notifications/ui';
import { SettingsPage } from '@/features/settings/ui';
import { RecordsPage } from '@/features/records/ui';

/** Anonymous users see the login page; signed-in users go back where they came from. */
function LoginRoute() {
  const location = useLocation();
  const authenticated = useAppSelector<RootState, boolean>(selectIsAuthenticated);
  if (authenticated) return <Navigate to={(location.state as { from?: string } | null)?.from ?? '/'} replace />;
  return (
    <Suspense fallback={<Spinner />}>
      <LoginPage />
    </Suspense>
  );
}

export const routes = [
  {
    path: '/login',
    element: <LoginRoute />,
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'assessments', element: <AssessmentsPage /> },
          { path: 'records', element: <RecordsPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
];

export const createRouter = () => createBrowserRouter(routes);
