import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { logout, selectUser } from '@/features/auth';
import { NotificationBell } from '@/features/notifications/ui';
import { useAppDispatch, useAppSelector } from '@/shared/hooks';
import { Button, Spinner } from '@/shared/ui';
import type { User } from '@/features/auth';
import type { RootState } from './rootReducer';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/assessments', label: 'Child cases' },
  { to: '/records', label: 'Registry' },
  { to: '/notifications', label: 'Notifications' },
  { to: '/settings', label: 'Settings' },
];

/** Application shell: header, navigation and the lazy-loaded page outlet. */
export function AppLayout() {
  const dispatch = useAppDispatch();
  const user = useAppSelector<RootState, User | null>(selectUser);

  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">Child Profile</span>
        <nav aria-label="Main">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="topbar-right">
          <NotificationBell />
          <NavLink to="/profile" className="nav-link">
            {user?.name}
          </NavLink>
          <Button variant="secondary" onClick={() => void dispatch(logout())}>
            Sign out
          </Button>
        </div>
      </header>
      <main className="content">
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
