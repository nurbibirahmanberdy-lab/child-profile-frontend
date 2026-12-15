import type { AuthState } from './authSlice';

/** Selectors depend on the slice shape only, never on the global RootState. */
type WithAuth = { auth: AuthState };

export const selectUser = (state: WithAuth) => state.auth.user;
export const selectIsAuthenticated = (state: WithAuth) => state.auth.user !== null;
export const selectAuthInitialized = (state: WithAuth) => state.auth.initialized;
export const selectLoginStatus = (state: WithAuth) => state.auth.loginStatus;
export const selectLoginError = (state: WithAuth) => state.auth.loginError;
export const selectProfileStatus = (state: WithAuth) => state.auth.profileStatus;
export const selectProfileError = (state: WithAuth) => state.auth.profileError;
