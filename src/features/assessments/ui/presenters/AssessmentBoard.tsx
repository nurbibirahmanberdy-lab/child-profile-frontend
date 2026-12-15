import { STATUS_LABELS, STATUS_ORDER, type Cohort, type Assessment, type AssessmentStatus } from '../../model/types';
import { AssessmentCard } from './AssessmentCard';

interface AssessmentBoardProps {
  columns: Record<AssessmentStatus, Assessment[]>;
  cohorts: Cohort[];
  pendingIds: string[];
  onStatusChange: (id: string, status: AssessmentStatus) => void;
  onRemove: (id: string) => void;
}

/** Presenter: renders three columns; contains no store logic. */
export function AssessmentBoard({ columns, cohorts, pendingIds, onStatusChange, onRemove }: AssessmentBoardProps) {
  return (
    <div className="board">
      {STATUS_ORDER.map((status) => (
        <section key={status} className="board-column" aria-label={STATUS_LABELS[status]}>
          <h3>
            {STATUS_LABELS[status]} <span className="muted">({columns[status].length})</span>
          </h3>
          {columns[status].length === 0 ? <p className="muted small">No assessments</p> : null}
          {columns[status].map((assessment) => (
            <AssessmentCard
              key={assessment.id}
              assessment={assessment}
              cohort={cohorts.find((p) => p.id === assessment.cohortId)}
              busy={pendingIds.includes(assessment.id)}
              onStatusChange={onStatusChange}
              onRemove={onRemove}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
