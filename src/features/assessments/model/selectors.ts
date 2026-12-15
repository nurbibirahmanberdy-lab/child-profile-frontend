import { createSelector } from '@reduxjs/toolkit';
import { assessmentsAdapter, type AssessmentsState } from './assessmentsSlice';
import { STATUS_ORDER, type Assessment, type AssessmentStatus } from './types';

type WithAssessments = { assessments: AssessmentsState };

const adapterSelectors = assessmentsAdapter.getSelectors((state: WithAssessments) => state.assessments.items);

export const selectAllAssessments = adapterSelectors.selectAll;
export const selectCohorts = (state: WithAssessments) => state.assessments.cohorts;
export const selectAssessmentsStatus = (state: WithAssessments) => state.assessments.status;
export const selectAssessmentsError = (state: WithAssessments) => state.assessments.error;
export const selectCreateStatus = (state: WithAssessments) => state.assessments.createStatus;
export const selectPendingIds = (state: WithAssessments) => state.assessments.pendingIds;
export const selectFilters = (state: WithAssessments) => state.assessments.filters;

/** Filtered assessments, memoised: recomputed only when assessments or filters change. */
export const selectVisibleAssessments = createSelector([selectAllAssessments, selectFilters], (assessments, filters) => {
  const query = filters.query.trim().toLowerCase();
  return assessments.filter(
    (assessment) =>
      (filters.cohortId === 'all' || assessment.cohortId === filters.cohortId) &&
      (filters.status === 'all' || assessment.status === filters.status) &&
      (query === '' || assessment.childCode.toLowerCase().includes(query)),
  );
});

export const selectColumns = createSelector([selectVisibleAssessments], (assessments) => {
  const columns = {} as Record<AssessmentStatus, Assessment[]>;
  for (const status of STATUS_ORDER) columns[status] = assessments.filter((assessment) => assessment.status === status);
  return columns;
});
