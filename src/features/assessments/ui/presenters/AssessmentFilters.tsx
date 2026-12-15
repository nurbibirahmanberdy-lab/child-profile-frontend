import type { Cohort, AssessmentStatus } from '../../model/types';
import { STATUS_LABELS, STATUS_ORDER } from '../../model/types';
import type { AssessmentFilters as Filters } from '../../model/assessmentsSlice';

interface AssessmentFiltersProps {
  filters: Filters;
  cohorts: Cohort[];
  onCohortChange: (cohortId: string) => void;
  onStatusChange: (status: AssessmentStatus | 'all') => void;
  onQueryChange: (query: string) => void;
}

export function AssessmentFilters({ filters, cohorts, onCohortChange, onStatusChange, onQueryChange }: AssessmentFiltersProps) {
  return (
    <div className="filters" role="search">
      <input placeholder="Search child code" aria-label="Search child code" defaultValue={filters.query} onChange={(e) => onQueryChange(e.target.value)} />
      <select aria-label="Filter by cohort" value={filters.cohortId} onChange={(e) => onCohortChange(e.target.value)}>
        <option value="all">All cohorts</option>
        {cohorts.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <select aria-label="Filter by status" value={filters.status} onChange={(e) => onStatusChange(e.target.value as AssessmentStatus | 'all')}>
        <option value="all">All statuses</option>
        {STATUS_ORDER.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>
    </div>
  );
}
