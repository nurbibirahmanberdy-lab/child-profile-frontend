import { lazy, Suspense, useCallback, useDeferredValue, useMemo, useState } from 'react';
import { List, type RowComponentProps } from 'react-window';
import { useAppSelector, useLoadOnMount } from '@/shared/hooks';
import { countRender } from '@/shared/lib';
import { Card, Spinner, StatusView } from '@/shared/ui';
import { fetchRecords, type RecordsState } from '../model/recordsSlice';
import { selectRecords, selectRecordsError, selectRecordsStatus } from '../model/selectors';
import { computeStats, filterRecords, percentileMap, sortRecords } from '../model/stats';
import type { ChildRecord, SortKey, SortState } from '../model/types';
import { RecordRow } from './RecordRow';

// The charting library is only needed once this card is shown, so it is a separate on-demand chunk.
// The import starts as soon as this route chunk is evaluated, so it downloads in parallel with the data request
// instead of after the first render (avoids a request waterfall).
const histogramChunk = import('./ScoreHistogram');
const ScoreHistogram = lazy(() => histogramChunk.then((m) => ({ default: m.ScoreHistogram })));

type State = { records: RecordsState };

const ROW_HEIGHT = 40;
const LIST_HEIGHT = 520;

interface VirtualRowProps {
  rows: ChildRecord[];
  percentiles: Map<string, number>;
  selected: Set<string>;
  onToggle: (id: string) => void;
}

function VirtualRow({ index, style, rows, percentiles, selected, onToggle }: RowComponentProps<VirtualRowProps>) {
  const record = rows[index];
  return <RecordRow record={record} rowIndex={index} selected={selected.has(record.id)} percentile={percentiles.get(record.id) ?? 0} onToggle={onToggle} style={style} />;
}

const COLUMNS: { key: SortKey | null; label: string }[] = [
  { key: null, label: '' },
  { key: 'childCode', label: 'Child code' },
  { key: 'site', label: 'Site' },
  { key: 'ageMonths', label: 'Age (mo)' },
  { key: null, label: 'Motor' },
  { key: null, label: 'Language' },
  { key: null, label: 'Social' },
  { key: null, label: 'Cognitive' },
  { key: 'fusedIndex', label: 'Fused index' },
  { key: null, label: 'Percentile' },
  { key: 'risk', label: 'Risk' },
  { key: 'lastAssessment', label: 'Last assessment' },
];

export function RecordsPage() {
  countRender('page');
  const items = useAppSelector<State, ChildRecord[]>(selectRecords);
  const status = useAppSelector<State, RecordsState['status']>(selectRecordsStatus);
  const error = useAppSelector<State, string | null>(selectRecordsError);
  useLoadOnMount((d) => d(fetchRecords()));

  const [query, setQuery] = useState('');
  const [risk, setRisk] = useState('all');
  const [sort, setSort] = useState<SortState>({ key: 'fusedIndex', dir: 'desc' });
  const [selected, setSelected] = useState<Set<string>>(new Set());

  // The search box stays responsive: the heavy list work follows a deferred copy of the query.
  const deferredQuery = useDeferredValue(query);
  // Recomputed only when its inputs change, not on selection changes.
  const rows = useMemo(() => sortRecords(filterRecords(items, deferredQuery, risk), sort), [items, deferredQuery, risk, sort]);
  const stats = useMemo(() => computeStats(rows), [rows]);
  const percentiles = useMemo(() => percentileMap(rows), [rows]);

  // Stable identity (functional update) so memoised rows are not re-rendered by the parent.
  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);
  const rowProps = useMemo(() => ({ rows, percentiles, selected, onToggle: toggle }), [rows, percentiles, selected, toggle]);
  const changeSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'desc' }));

  return (
    <>
      <h1 className="page-title">Assessment registry</h1>
      <Card title="Filters">
        <div className="filters">
          <input type="search" placeholder="Search child code or site" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select aria-label="Risk" value={risk} onChange={(e) => setRisk(e.target.value)}>
            <option value="all">All risk levels</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <span className="muted" data-testid="selected-count">{selected.size} selected</span>
        </div>
      </Card>
      <StatusView status={status} error={error} isEmpty={items.length === 0} onRetry={() => undefined}>
        <div className="grid grid-4">
          <Card title="Records"><p className="stat-value" data-testid="result-count">{stats.count}</p></Card>
          <Card title="Mean fused index"><p className="stat-value">{stats.mean.toFixed(1)}</p></Card>
          <Card title="Median / P90"><p className="stat-value">{stats.median.toFixed(0)} / {stats.p90.toFixed(0)}</p></Card>
          <Card title="High risk"><p className="stat-value">{(stats.highRiskShare * 100).toFixed(1)}%</p></Card>
        </div>
        <Card title="Distribution of the fused index">
          <Suspense fallback={<div className="histogram histogram-placeholder"><Spinner /></div>}>
            <ScoreHistogram data={stats.histogram} />
          </Suspense>
        </Card>
        <Card title="Records">
          <div className="vgrid" role="table" aria-label="Assessment records" aria-rowcount={rows.length + 1}>
            <div role="row" className="vhead">
              {COLUMNS.map((c, i) => (
                <div key={i} role="columnheader">
                  {c.key ? <button className="th-btn" onClick={() => changeSort(c.key!)}>{c.label}</button> : c.label}
                </div>
              ))}
            </div>
            <List rowComponent={VirtualRow} rowCount={rows.length} rowHeight={ROW_HEIGHT} rowProps={rowProps} overscanCount={6} defaultHeight={LIST_HEIGHT} style={{ height: LIST_HEIGHT }} />
          </div>
        </Card>
      </StatusView>
    </>
  );
}
