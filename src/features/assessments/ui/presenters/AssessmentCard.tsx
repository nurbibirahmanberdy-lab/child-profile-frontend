import { Badge, Button } from '@/shared/ui';
import { formatDate } from '@/shared/lib';
import { DOMAINS, DOMAIN_LABELS, MODALITY_LABELS, STATUS_LABELS, STATUS_ORDER, type Cohort, type Assessment, type AssessmentStatus } from '../../model/types';

interface AssessmentCardProps {
  assessment: Assessment;
  cohort?: Cohort;
  busy: boolean;
  onStatusChange: (id: string, status: AssessmentStatus) => void;
  onRemove: (id: string) => void;
}

const RISK_TONE = { low: 'neutral', medium: 'warning', high: 'danger' } as const;

export function AssessmentCard({ assessment, cohort, busy, onStatusChange, onRemove }: AssessmentCardProps) {
  return (
    <article className="assessment-card" aria-busy={busy} data-testid={`assessment-${assessment.id}`}>
      <div className="assessment-card-top">
        <strong>{assessment.childCode}</strong>
        <Badge tone={RISK_TONE[assessment.risk]}>{assessment.risk} risk</Badge>
      </div>
      <p className="muted small">
        {cohort ? <span className="dot" style={{ background: cohort.color }} /> : null}
        {cohort?.name ?? 'No cohort'} · {assessment.ageMonths} months
      </p>
      <p className="muted small">{assessment.modalities.map((m) => MODALITY_LABELS[m]).join(' + ')}</p>
      <p className="small scores" aria-label="Fused developmental index by domain">
        {DOMAINS.map((d) => `${DOMAIN_LABELS[d]} ${assessment.scores[d]}`).join(' · ')}
      </p>
      <p className="muted small">Follow-up {formatDate(assessment.followUpDate)}</p>
      <div className="assessment-card-actions">
        <select
          aria-label={`Status of ${assessment.childCode}`}
          value={assessment.status}
          disabled={busy}
          onChange={(e) => onStatusChange(assessment.id, e.target.value as AssessmentStatus)}
        >
          {STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <Button variant="ghost" disabled={busy} onClick={() => onRemove(assessment.id)} aria-label={`Delete ${assessment.childCode}`}>
          Delete
        </Button>
      </div>
    </article>
  );
}
