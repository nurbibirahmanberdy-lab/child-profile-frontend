import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';
import { selectIsAuthenticated } from '@/features/auth';
import { useAppSelector } from '@/shared/hooks';
import { Spinner } from '@/shared/ui';
import { AppLayout } from './AppLayout';
import { RequireAuth } from './RequireAuth';
import type { RootState } from './rootReducer';

// Every feature page is a separate chunk loaded on demand (code splitting).
const LoginPage = lazy(() => import('@/features/auth/ui').then((m) => ({ default: m.LoginPage })));
const ProfilePage = lazy(() => import('@/features/auth/ui').then((m) => ({ default: m.ProfilePage })));
const DashboardPage = lazy(() => import('@/features/dashboard/ui').then((m) => ({ default: m.DashboardPage })));
const AssessmentsPage = lazy(() => import('@/features/assessments/ui').then((m) => ({ default: m.AssessmentsPage })));
const NotificationsPage = lazy(() => import('@/features/notifications/ui').then((m) => ({ default: m.NotificationsPage })));
const SettingsPage = lazy(() => import('@/features/settings/ui').then((m) => ({ default: m.SettingsPage })));
const RecordsPage = lazy(() => import('@/features/records/ui').then((m) => ({ default: m.RecordsPage })));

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
