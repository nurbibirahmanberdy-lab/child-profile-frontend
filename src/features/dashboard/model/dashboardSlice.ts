import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { toErrorMessage } from '@/core/errors';
import type { AsyncStatus } from '@/shared/types';
import type { AnalyticsApi } from '../api/analyticsApi';
import type { Analytics } from './types';

export interface DashboardExtra {
  analyticsApi: AnalyticsApi;
}

export const fetchAnalytics = createAsyncThunk.withTypes<{ extra: DashboardExtra; rejectValue: string }>()(
  'dashboard/fetch',
  async (_: void, { extra, rejectWithValue }) => {
    try {
      return await extra.analyticsApi.getAnalytics();
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export interface DashboardState {
  data: Analytics | null;
  status: AsyncStatus;
  error: string | null;
}

export const initialDashboardState: DashboardState = { data: null, status: 'idle', error: null };

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: initialDashboardState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalytics.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      // Previous data is kept on failure, so the page shows stale numbers plus an error banner.
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load analytics';
      });
  },
});

export const dashboardReducer = dashboardSlice.reducer;
