import { memo, type CSSProperties } from 'react';
import { countRender, formatDate } from '@/shared/lib';
import { Badge } from '@/shared/ui';
import { DOMAIN_KEYS, type ChildRecord } from '../model/types';

interface RecordRowProps {
  record: ChildRecord;
  selected: boolean;
  percentile: number;
  onToggle: (id: string) => void;
  /** Absolute position supplied by the virtual list. */
  style: CSSProperties;
  rowIndex: number;
}

const TONE = { low: 'success', medium: 'warning', high: 'danger' } as const;

/** One grid row. Rendered only while it is inside (or near) the viewport. */
function RecordRowImpl({ record, selected, percentile, onToggle, style, rowIndex }: RecordRowProps) {
  countRender('row');
  return (
    <div role="row" aria-rowindex={rowIndex + 2} aria-selected={selected} data-row className={selected ? 'vrow is-selected' : 'vrow'} style={style}>
      <div role="cell">
        <input type="checkbox" checked={selected} onChange={() => onToggle(record.id)} aria-label={`Select ${record.childCode}`} />
      </div>
      <div role="cell">{record.childCode}</div>
      <div role="cell">{record.site}</div>
      <div role="cell">{record.ageMonths}</div>
      {DOMAIN_KEYS.map((key) => (
        <div role="cell" key={key}>
          <div className="score" style={{ ['--v' as string]: `${record.scores[key]}%` }}>
            {record.scores[key]}
          </div>
        </div>
      ))}
      <div role="cell">{record.fusedIndex.toFixed(1)}</div>
      <div role="cell">{percentile.toFixed(0)}</div>
      <div role="cell">
        <Badge tone={TONE[record.risk]}>{record.risk}</Badge>
      </div>
      <div role="cell">{formatDate(record.lastAssessment)}</div>
    </div>
  );
}

// react-window hands out a fresh style object per render, so compare its position instead of its identity.
const sameProps = (a: RecordRowProps, b: RecordRowProps) =>
  a.record === b.record && a.selected === b.selected && a.percentile === b.percentile && a.onToggle === b.onToggle && a.rowIndex === b.rowIndex && a.style.top === b.style.top;

export const RecordRow = memo(RecordRowImpl, sameProps);
