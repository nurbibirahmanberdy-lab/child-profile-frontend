import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { selectAuthInitialized, selectIsAuthenticated } from '@/features/auth';
import { useAppSelector } from '@/shared/hooks';
import { Spinner } from '@/shared/ui';
import type { RootState } from './rootReducer';

/** Route guard: redirects anonymous users to /login. */
export function RequireAuth() {
  const location = useLocation();
  const initialized = useAppSelector<RootState, boolean>(selectAuthInitialized);
  const authenticated = useAppSelector<RootState, boolean>(selectIsAuthenticated);

  if (!initialized) return <Spinner label="Restoring session" />;
  if (!authenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
