import { useState, type FormEvent } from 'react';
import { Button } from '@/shared/ui';
import { MODALITIES, MODALITY_LABELS, type Cohort, type Modality, type NewAssessment } from '../../model/types';

interface AssessmentFormProps {
  cohorts: Cohort[];
  saving: boolean;
  onSubmit: (assessment: NewAssessment) => void;
}

export function AssessmentForm({ cohorts, saving, onSubmit }: AssessmentFormProps) {
  const [childCode, setChildCode] = useState('');
  const [cohortId, setCohortId] = useState(cohorts[0]?.id ?? '');
  const [ageMonths, setAgeMonths] = useState(42);
  const [modalities, setModalities] = useState<Modality[]>(['video', 'questionnaire']);
  const [followUpDate, setFollowUpDate] = useState(() => new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10));

  const toggle = (modality: Modality) =>
    setModalities((current) => (current.includes(modality) ? current.filter((m) => m !== modality) : [...current, modality]));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!childCode.trim() || !cohortId) return;
    onSubmit({ childCode: childCode.trim().toUpperCase(), cohortId, ageMonths, modalities, followUpDate });
    setChildCode('');
  };

  return (
    <form className="form form-inline" onSubmit={handleSubmit} aria-label="New child case">
      <input placeholder="Child code, e.g. C-021" aria-label="Child code (pseudonym)" value={childCode} onChange={(e) => setChildCode(e.target.value)} required />
      <select aria-label="Cohort" value={cohortId} onChange={(e) => setCohortId(e.target.value)}>
        {cohorts.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <input type="number" min={12} max={96} aria-label="Age in months" value={ageMonths} onChange={(e) => setAgeMonths(Number(e.target.value))} required />
      <input type="date" aria-label="Follow-up date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} required />
      <fieldset className="modalities">
        <legend className="sr-only">Data modalities</legend>
        {MODALITIES.map((m) => (
          <label key={m} className="checkbox">
            <input type="checkbox" checked={modalities.includes(m)} onChange={() => toggle(m)} /> {MODALITY_LABELS[m]}
          </label>
        ))}
      </fieldset>
      <Button type="submit" loading={saving}>
        Add case
      </Button>
    </form>
  );
}
