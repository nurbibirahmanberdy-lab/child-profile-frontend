import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { createMemoryStorage } from '@/core/storage';
import { login, logout, restoreSession, selectIsAuthenticated } from '@/features/auth';
import { selectNotifications } from '@/features/notifications';
import { simulateErrorsChanged } from '@/features/settings';
import { changeAssessmentStatus, createAssessment, fetchAssessments, selectAllAssessments } from '@/features/assessments';
import { fetchAnalytics } from '@/features/dashboard';
import { RequireAuth } from './RequireAuth';
import { createServices } from './services';
import { createAppStore } from './store';
import { Provider } from 'react-redux';

function setup() {
  const storage = createMemoryStorage();
  const { services, flags } = createServices({ storage, latencyMs: 0 });
  const store = createAppStore({ services, flags });
  return { store, storage, flags };
}

const credentials = { email: 'demo@childprofile.dev', password: 'demo123' };

describe('application wiring (features communicate only through the store)', () => {
  it('assessment events create notifications and refresh the dashboard', async () => {
    const { store } = setup();
    await store.dispatch(login(credentials));
    await store.dispatch(fetchAssessments());
    await store.dispatch(fetchAnalytics());
    const before = store.getState().dashboard.data?.summary.total ?? 0;

    await store.dispatch(createAssessment({ childCode: 'C-777', cohortId: 'c1', ageMonths: 45, modalities: ['video', 'audio'], followUpDate: '2030-01-01' }));
    await waitFor(() => expect(store.getState().dashboard.data?.summary.total).toBe(before + 1));

    const messages = selectNotifications(store.getState()).map((n) => n.message);
    expect(messages.some((m) => m.includes('Case C-777 added.'))).toBe(true);
  });

  it('reviewing a case changes analytics', async () => {
    const { store } = setup();
    await store.dispatch(login(credentials));
    await store.dispatch(fetchAssessments());
    await store.dispatch(fetchAnalytics());
    const before = store.getState().dashboard.data!.summary.reviewed;
    const open = selectAllAssessments(store.getState()).find((t) => t.status === 'collected')!;
    await store.dispatch(changeAssessmentStatus({ id: open.id, status: 'reviewed' }));
    await waitFor(() => expect(store.getState().dashboard.data!.summary.reviewed).toBe(before + 1));
  });

  it('simulated failures reach the UI state and an error notification', async () => {
    const { store, flags } = setup();
    await store.dispatch(login(credentials));
    store.dispatch(simulateErrorsChanged(true));
    expect(flags.simulateErrors).toBe(true); // listener updated the mock backend
    let failed = false;
    for (let i = 0; i < 30 && !failed; i += 1) {
      await store.dispatch(fetchAssessments());
      failed = store.getState().assessments.status === 'failed';
    }
    expect(failed).toBe(true);
    expect(store.getState().assessments.error).toMatch(/unavailable/i);
  });

  it('persists settings and logout clears user data but keeps settings', async () => {
    const { store, storage } = setup();
    await store.dispatch(login(credentials));
    store.dispatch(simulateErrorsChanged(false));
    await store.dispatch(fetchAssessments());
    await store.dispatch(logout());
    expect(selectIsAuthenticated(store.getState())).toBe(false);
    expect(selectAllAssessments(store.getState())).toHaveLength(0);
    expect(storage.get('settings')).not.toBeNull();
  });
});

describe('RequireAuth guard', () => {
  it('redirects anonymous users to /login', async () => {
    const { store } = setup();
    await store.dispatch(restoreSession());
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/assessments']}>
          <Routes>
            <Route path="/login" element={<p>login page</p>} />
            <Route element={<RequireAuth />}>
              <Route path="/assessments" element={<p>secret</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    expect(await screen.findByText('login page')).toBeInTheDocument();
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });
});
