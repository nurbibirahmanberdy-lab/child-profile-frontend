import { useEffect } from 'react';
import { useAppDispatch, useAppSelector, useDebouncedValue, useLoadOnMount } from '@/shared/hooks';
import { Card, StatusView } from '@/shared/ui';
import { useState } from 'react';
import { changeAssessmentStatus, createAssessment, fetchAssessments, filtersChanged, removeAssessment, type AssessmentsState } from '../../model/assessmentsSlice';
import {
  selectColumns,
  selectCreateStatus,
  selectFilters,
  selectPendingIds,
  selectCohorts,
  selectAssessmentsError,
  selectAssessmentsStatus,
  selectVisibleAssessments,
} from '../../model/selectors';
import type { Cohort, Assessment, AssessmentStatus } from '../../model/types';
import { AssessmentBoard } from '../presenters/AssessmentBoard';
import { AssessmentFilters } from '../presenters/AssessmentFilters';
import { AssessmentForm } from '../presenters/AssessmentForm';

type State = { assessments: AssessmentsState };

export function AssessmentsContainer() {
  const dispatch = useAppDispatch();
  const status = useAppSelector<State, AssessmentsState['status']>(selectAssessmentsStatus);
  const error = useAppSelector<State, string | null>(selectAssessmentsError);
  const cohorts = useAppSelector<State, Cohort[]>(selectCohorts);
  const columns = useAppSelector<State, Record<AssessmentStatus, Assessment[]>>(selectColumns);
  const visible = useAppSelector<State, Assessment[]>(selectVisibleAssessments);
  const pendingIds = useAppSelector<State, string[]>(selectPendingIds);
  const createStatus = useAppSelector<State, AssessmentsState['createStatus']>(selectCreateStatus);
  const filters = useAppSelector<State, AssessmentsState['filters']>(selectFilters);

  useLoadOnMount((d) => d(fetchAssessments()));

  // Debounce the search box so the store is not updated on every keystroke.
  const [query, setQuery] = useState(filters.query);
  const debouncedQuery = useDebouncedValue(query, 250);
  useEffect(() => {
    dispatch(filtersChanged({ query: debouncedQuery }));
  }, [debouncedQuery, dispatch]);

  return (
    <>
      <h1 className="page-title">Child cases</h1>
      <Card title="Add a child case (pseudonymised)">
        <AssessmentForm cohorts={cohorts} saving={createStatus === 'loading'} onSubmit={(assessment) => void dispatch(createAssessment(assessment))} />
      </Card>
      <AssessmentFilters
        filters={filters}
        cohorts={cohorts}
        onCohortChange={(cohortId) => dispatch(filtersChanged({ cohortId }))}
        onStatusChange={(s) => dispatch(filtersChanged({ status: s }))}
        onQueryChange={setQuery}
      />
      <StatusView status={status} error={error} isEmpty={visible.length === 0 && cohorts.length === 0} onRetry={() => void dispatch(fetchAssessments())}>
        <AssessmentBoard
          columns={columns}
          cohorts={cohorts}
          pendingIds={pendingIds}
          onStatusChange={(id, s) => void dispatch(changeAssessmentStatus({ id, status: s }))}
          onRemove={(id) => void dispatch(removeAssessment(id))}
        />
      </StatusView>
    </>
  );
}
