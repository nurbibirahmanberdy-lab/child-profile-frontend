import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { toErrorMessage } from '@/core/errors';
import type { AsyncStatus } from '@/shared/types';
import type { RecordsApi } from '../api/recordsApi';
import type { ChildRecord } from './types';

export interface RecordsExtra {
  recordsApi: RecordsApi;
}

export const fetchRecords = createAsyncThunk.withTypes<{ extra: RecordsExtra; rejectValue: string }>()(
  'records/fetch',
  async (_: void, { extra, rejectWithValue }) => {
    try {
      return await extra.recordsApi.listRecords();
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export interface RecordsState {
  items: ChildRecord[];
  status: AsyncStatus;
  error: string | null;
}

const initialState: RecordsState = { items: [], status: 'idle', error: null };

const recordsSlice = createSlice({
  name: 'records',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecords.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchRecords.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchRecords.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load records.';
      });
  },
});

export const recordsReducer = recordsSlice.reducer;
