import { createAsyncThunk, createEntityAdapter, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { toErrorMessage } from '@/core/errors';
import type { AsyncStatus } from '@/shared/types';
import type { AssessmentsApi } from '../api/assessmentsApi';
import type { NewAssessment, Cohort, Assessment, AssessmentStatus } from './types';

export interface AssessmentsExtra {
  assessmentsApi: AssessmentsApi;
}

const createThunk = createAsyncThunk.withTypes<{ extra: AssessmentsExtra; rejectValue: string }>();

export const fetchAssessments = createThunk('assessments/fetch', async (_: void, { extra, rejectWithValue }) => {
  try {
    const [cohorts, assessments] = await Promise.all([extra.assessmentsApi.listCohorts(), extra.assessmentsApi.listAssessments()]);
    return { cohorts, assessments };
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const createAssessment = createThunk('assessments/create', async (input: NewAssessment, { extra, rejectWithValue }) => {
  try {
    return await extra.assessmentsApi.createAssessment(input);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const changeAssessmentStatus = createThunk(
  'assessments/changeStatus',
  async (arg: { id: string; status: AssessmentStatus }, { extra, rejectWithValue }) => {
    try {
      return await extra.assessmentsApi.updateStatus(arg.id, arg.status);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const removeAssessment = createThunk('assessments/remove', async (id: string, { extra, rejectWithValue }) => {
  try {
    return await extra.assessmentsApi.removeAssessment(id);
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const assessmentsAdapter = createEntityAdapter<Assessment>({
  sortComparer: (a, b) => a.followUpDate.localeCompare(b.followUpDate),
});

export interface AssessmentFilters {
  cohortId: string | 'all';
  status: AssessmentStatus | 'all';
  query: string;
}

export interface AssessmentsState {
  items: ReturnType<typeof assessmentsAdapter.getInitialState>;
  cohorts: Cohort[];
  status: AsyncStatus;
  error: string | null;
  /** IDs with a mutation in flight: lets the UI disable only the affected card. */
  pendingIds: string[];
  createStatus: AsyncStatus;
  filters: AssessmentFilters;
}

export const initialAssessmentsState: AssessmentsState = {
  items: assessmentsAdapter.getInitialState(),
  cohorts: [],
  status: 'idle',
  error: null,
  pendingIds: [],
  createStatus: 'idle',
  filters: { cohortId: 'all', status: 'all', query: '' },
};

const addPending = (state: AssessmentsState, id: string) => {
  if (!state.pendingIds.includes(id)) state.pendingIds.push(id);
};
const removePending = (state: AssessmentsState, id: string) => {
  state.pendingIds = state.pendingIds.filter((x) => x !== id);
};

const assessmentsSlice = createSlice({
  name: 'assessments',
  initialState: initialAssessmentsState,
  reducers: {
    filtersChanged: (state, action: PayloadAction<Partial<AssessmentFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssessments.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAssessments.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.cohorts = action.payload.cohorts;
        assessmentsAdapter.setAll(state.items, action.payload.assessments);
      })
      .addCase(fetchAssessments.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Could not load assessments';
      })
      .addCase(createAssessment.pending, (state) => {
        state.createStatus = 'loading';
      })
      .addCase(createAssessment.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        assessmentsAdapter.addOne(state.items, action.payload);
      })
      .addCase(createAssessment.rejected, (state) => {
        state.createStatus = 'failed';
      })
      .addCase(changeAssessmentStatus.pending, (state, action) => addPending(state, action.meta.arg.id))
      .addCase(changeAssessmentStatus.fulfilled, (state, action) => {
        removePending(state, action.meta.arg.id);
        assessmentsAdapter.upsertOne(state.items, action.payload);
      })
      .addCase(changeAssessmentStatus.rejected, (state, action) => removePending(state, action.meta.arg.id))
      .addCase(removeAssessment.pending, (state, action) => addPending(state, action.meta.arg))
      .addCase(removeAssessment.fulfilled, (state, action) => {
        removePending(state, action.payload.id);
        assessmentsAdapter.removeOne(state.items, action.payload.id);
      })
      .addCase(removeAssessment.rejected, (state, action) => removePending(state, action.meta.arg));
  },
});

export const { filtersChanged } = assessmentsSlice.actions;
export const assessmentsReducer = assessmentsSlice.reducer;
