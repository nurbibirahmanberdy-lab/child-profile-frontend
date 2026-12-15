import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/core/errors';
import { createMemoryStorage } from '@/core/storage';
import type { AuthApi } from '../api/authApi';
import { authReducer, login, logout, restoreSession } from './authSlice';
import { selectIsAuthenticated } from './selectors';

const user = { id: 'u1', email: 'a@b.c', name: 'Ann', jobTitle: 'Dev' };

function setup(api: Partial<AuthApi> = {}) {
  const storage = createMemoryStorage();
  const authApi: AuthApi = {
    login: vi.fn().mockResolvedValue({ user, token: 'tok' }),
    me: vi.fn().mockResolvedValue(user),
    updateProfile: vi.fn().mockResolvedValue(user),
    ...api,
  };
  const store = configureStore({
    reducer: { auth: authReducer },
    middleware: (gd) => gd({ thunk: { extraArgument: { authApi, storage } } }),
  });
  return { store, storage, authApi };
}

describe('auth slice', () => {
  it('logs in, keeps the user and persists the token', async () => {
    const { store, storage } = setup();
    await store.dispatch(login({ email: 'a@b.c', password: 'x' }));
    expect(selectIsAuthenticated(store.getState())).toBe(true);
    expect(storage.get('token')).toBe('tok');
  });

  it('exposes the API error message on a failed login', async () => {
    const { store } = setup({ login: vi.fn().mockRejectedValue(new ApiError(401, 'Invalid email or password.')) });
    await store.dispatch(login({ email: 'a@b.c', password: 'bad' }));
    expect(store.getState().auth.loginStatus).toBe('failed');
    expect(store.getState().auth.loginError).toBe('Invalid email or password.');
    expect(selectIsAuthenticated(store.getState())).toBe(false);
  });

  it('restores a session from a stored token and drops invalid ones', async () => {
    const ok = setup();
    ok.storage.set('token', 'tok');
    await ok.store.dispatch(restoreSession());
    expect(selectIsAuthenticated(ok.store.getState())).toBe(true);

    const bad = setup({ me: vi.fn().mockRejectedValue(new ApiError(401, 'expired')) });
    bad.storage.set('token', 'old');
    await bad.store.dispatch(restoreSession());
    expect(selectIsAuthenticated(bad.store.getState())).toBe(false);
    expect(bad.storage.get('token')).toBeNull();
    expect(bad.store.getState().auth.initialized).toBe(true);
  });

  it('logout removes the token', async () => {
    const { store, storage } = setup();
    await store.dispatch(login({ email: 'a@b.c', password: 'x' }));
    await store.dispatch(logout());
    expect(storage.get('token')).toBeNull();
  });
});
