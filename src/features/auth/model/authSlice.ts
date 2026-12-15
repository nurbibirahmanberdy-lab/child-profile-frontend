import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { toErrorMessage } from '@/core/errors';
import type { StorageService } from '@/core/storage';
import type { AsyncStatus } from '@/shared/types';
import type { AuthApi } from '../api/authApi';
import type { Credentials, ProfilePatch, User } from './types';

/** Only the dependencies this feature really needs are declared (dependency inversion). */
export interface AuthExtra {
  authApi: AuthApi;
  storage: StorageService;
}

const TOKEN_KEY = 'token';
const createThunk = createAsyncThunk.withTypes<{ extra: AuthExtra; rejectValue: string }>();

export const login = createThunk('auth/login', async (credentials: Credentials, { extra, rejectWithValue }) => {
  try {
    const { user, token } = await extra.authApi.login(credentials);
    extra.storage.set(TOKEN_KEY, token);
    return user;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

/** Called once at start-up: restores the user if a valid token is stored. */
export const restoreSession = createThunk('auth/restoreSession', async (_: void, { extra, rejectWithValue }) => {
  const token = extra.storage.get<string>(TOKEN_KEY);
  if (!token) return rejectWithValue('No stored session');
  try {
    return await extra.authApi.me(token);
  } catch (error) {
    extra.storage.remove(TOKEN_KEY);
    return rejectWithValue(toErrorMessage(error));
  }
});

/** Removes the stored token. The root reducer resets all user data when this succeeds. */
export const logout = createThunk('auth/logout', async (_: void, { extra }) => {
  extra.storage.remove(TOKEN_KEY);
});

export const updateProfile = createThunk('auth/updateProfile', async (patch: ProfilePatch, { extra, rejectWithValue }) => {
  const token = extra.storage.get<string>(TOKEN_KEY);
  if (!token) return rejectWithValue('You are not signed in');
  try {
    return await extra.authApi.updateProfile(token, patch);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export interface AuthState {
  user: User | null;
  /** True after the first session-restore attempt finished (success or not). */
  initialized: boolean;
  loginStatus: AsyncStatus;
  loginError: string | null;
  profileStatus: AsyncStatus;
  profileError: string | null;
}

export const initialAuthState: AuthState = {
  user: null,
  initialized: false,
  loginStatus: 'idle',
  loginError: null,
  profileStatus: 'idle',
  profileError: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loginStatus = 'loading';
        state.loginError = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loginStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.loginStatus = 'failed';
        state.loginError = action.payload ?? 'Login failed';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.initialized = true;
      })
      .addCase(updateProfile.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileStatus = 'succeeded';
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileStatus = 'failed';
        state.profileError = action.payload ?? 'Could not save the profile';
      });
  },
});

export const authReducer = authSlice.reducer;
