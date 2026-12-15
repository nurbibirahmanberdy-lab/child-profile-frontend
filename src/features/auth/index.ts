/** Public state API of the auth feature. UI lives in "./ui" so it can be code-split. */
export { authReducer, login, restoreSession, updateProfile, logout } from './model/authSlice';
export type { AuthState, AuthExtra } from './model/authSlice';
export { selectUser, selectIsAuthenticated, selectAuthInitialized } from './model/selectors';
export type { AuthApi } from './api/authApi';
export type { User, Credentials, ProfilePatch } from './model/types';
