import { memo } from 'react';
import { countRender, formatDate } from '@/shared/lib';
import { Badge } from '@/shared/ui';
import { DOMAIN_KEYS, type ChildRecord } from '../model/types';

interface RecordRowProps {
  record: ChildRecord;
  selected: boolean;
  percentile: number;
  onToggle: (id: string) => void;
}

const TONE = { low: 'success', medium: 'warning', high: 'danger' } as const;

export const RecordRow = memo(function RecordRow({ record, selected, percentile, onToggle }: RecordRowProps) {
  countRender('row');
  return (
    <tr aria-selected={selected} className={selected ? 'is-selected' : undefined}>
      <td>
        <input type="checkbox" checked={selected} onChange={() => onToggle(record.id)} aria-label={`Select ${record.childCode}`} />
      </td>
      <td>{record.childCode}</td>
      <td>{record.site}</td>
      <td>{record.ageMonths}</td>
      {DOMAIN_KEYS.map((key) => (
        <td key={key}>
          <div className="score" style={{ ['--v' as string]: `${record.scores[key]}%` }}>
            {record.scores[key]}
          </div>
        </td>
      ))}
      <td>{record.fusedIndex.toFixed(1)}</td>
      <td>{percentile.toFixed(0)}</td>
      <td>
        <Badge tone={TONE[record.risk]}>{record.risk}</Badge>
      </td>
      <td>{formatDate(record.lastAssessment)}</td>
    </tr>
  );
});
