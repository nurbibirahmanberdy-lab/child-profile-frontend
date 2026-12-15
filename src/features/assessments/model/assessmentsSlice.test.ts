import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/core/errors';
import type { AssessmentsApi } from '../api/assessmentsApi';
import { selectColumns, selectVisibleAssessments } from './selectors';
import { changeAssessmentStatus, createAssessment, fetchAssessments, filtersChanged, removeAssessment, assessmentsReducer } from './assessmentsSlice';
import type { Assessment } from './types';

const assessment = (id: string, overrides: Partial<Assessment> = {}): Assessment => ({
  id,
  cohortId: 'c1',
  childCode: `C-00${id}`,
  ageMonths: 40,
  modalities: ['video', 'audio'],
  scores: { motor: 70, language: 72, social: 68, cognitive: 75 },
  risk: 'low',
  status: 'collected',
  followUpDate: '2030-01-0' + id,
  createdAt: '2030-01-01T00:00:00Z',
  reviewedAt: null,
  ...overrides,
});

function setup(overrides: Partial<AssessmentsApi> = {}) {
  const assessmentsApi: AssessmentsApi = {
    listCohorts: vi.fn().mockResolvedValue([{ id: 'c1', name: 'Alpha', color: '#000' }]),
    listAssessments: vi.fn().mockResolvedValue([assessment('1'), assessment('2', { status: 'reviewed' })]),
    createAssessment: vi.fn().mockResolvedValue(assessment('3')),
    updateStatus: vi.fn().mockImplementation(async (id: string, status: Assessment['status']) => assessment(id, { status })),
    removeAssessment: vi.fn().mockImplementation(async (id: string) => ({ id })),
    ...overrides,
  };
  const store = configureStore({
    reducer: { assessments: assessmentsReducer },
    middleware: (gd) => gd({ thunk: { extraArgument: { assessmentsApi } } }),
  });
  return { store, assessmentsApi };
}

describe('assessments slice', () => {
  it('goes idle -> loading -> succeeded and stores entities', async () => {
    const { store } = setup();
    expect(store.getState().assessments.status).toBe('idle');
    const promise = store.dispatch(fetchAssessments());
    expect(store.getState().assessments.status).toBe('loading');
    await promise;
    expect(store.getState().assessments.status).toBe('succeeded');
    expect(store.getState().assessments.items.ids).toHaveLength(2);
    expect(store.getState().assessments.cohorts).toHaveLength(1);
  });

  it('stores the error message and keeps old data when a refresh fails', async () => {
    const { store, assessmentsApi } = setup();
    await store.dispatch(fetchAssessments());
    vi.mocked(assessmentsApi.listAssessments).mockRejectedValueOnce(new ApiError(503, 'Service temporarily unavailable.'));
    await store.dispatch(fetchAssessments());
    const state = store.getState().assessments;
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Service temporarily unavailable.');
    expect(state.items.ids).toHaveLength(2);
  });

  it('marks an item as pending during a status change and clears it afterwards', async () => {
    const { store } = setup();
    await store.dispatch(fetchAssessments());
    const promise = store.dispatch(changeAssessmentStatus({ id: '1', status: 'reviewed' }));
    expect(store.getState().assessments.pendingIds).toEqual(['1']);
    await promise;
    expect(store.getState().assessments.pendingIds).toEqual([]);
    expect(store.getState().assessments.items.entities['1']?.status).toBe('reviewed');
  });

  it('is pessimistic: a failed update leaves the assessment unchanged', async () => {
    const { store } = setup({ updateStatus: vi.fn().mockRejectedValue(new ApiError(500, 'boom')) });
    await store.dispatch(fetchAssessments());
    await store.dispatch(changeAssessmentStatus({ id: '1', status: 'reviewed' }));
    expect(store.getState().assessments.items.entities['1']?.status).toBe('collected');
    expect(store.getState().assessments.pendingIds).toEqual([]);
  });

  it('adds created assessments and removes deleted ones', async () => {
    const { store } = setup();
    await store.dispatch(fetchAssessments());
    await store.dispatch(createAssessment({ childCode: 'C-099', cohortId: 'c1', ageMonths: 40, modalities: ['video'], followUpDate: '2030-02-01' }));
    expect(store.getState().assessments.items.ids).toHaveLength(3);
    await store.dispatch(removeAssessment('1'));
    expect(store.getState().assessments.items.entities['1']).toBeUndefined();
  });

  it('filters and groups assessments through memoised selectors', async () => {
    const { store } = setup();
    await store.dispatch(fetchAssessments());
    store.dispatch(filtersChanged({ query: 'c-002' }));
    expect(selectVisibleAssessments(store.getState())).toHaveLength(1);
    const first = selectColumns(store.getState());
    expect(selectColumns(store.getState())).toBe(first); // same reference: memoised
    expect(first.reviewed).toHaveLength(1);
    expect(first.collected).toHaveLength(0);
  });
});
