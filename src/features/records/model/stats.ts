import type { ChildRecord, RecordStats, SortState } from './types';

const RISK_ORDER = { low: 0, medium: 1, high: 2 } as const;

export function filterRecords(items: ChildRecord[], query: string, risk: string): ChildRecord[] {
  const q = query.trim().toLowerCase();
  return items.filter((r) => (risk === 'all' || r.risk === risk) && (q === '' || r.childCode.toLowerCase().includes(q) || r.site.toLowerCase().includes(q)));
}

export function sortRecords(rows: ChildRecord[], sort: SortState): ChildRecord[] {
  const sign = sort.dir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    switch (sort.key) {
      case 'risk':
        return sign * (RISK_ORDER[a.risk] - RISK_ORDER[b.risk]);
      case 'ageMonths':
      case 'fusedIndex':
        return sign * (a[sort.key] - b[sort.key]);
      default:
        return sign * a[sort.key].localeCompare(b[sort.key]);
    }
  });
}

/** Summary numbers and a 10-bin histogram of the fused index. */
export function computeStats(rows: ChildRecord[]): RecordStats {
  const n = rows.length;
  const sorted = rows.map((r) => r.fusedIndex).sort((a, b) => a - b);
  const at = (p: number) => (n === 0 ? 0 : sorted[Math.min(n - 1, Math.floor(p * n))]);
  const histogram = Array.from({ length: 10 }, (_, i) => ({ label: `${i * 10}-${i * 10 + 9}`, value: 0 }));
  for (const value of sorted) histogram[Math.min(9, Math.floor(value / 10))].value += 1;
  return {
    count: n,
    mean: n === 0 ? 0 : sorted.reduce((x, y) => x + y, 0) / n,
    median: at(0.5),
    p90: at(0.9),
    highRiskShare: n === 0 ? 0 : rows.filter((r) => r.risk === 'high').length / n,
    histogram,
  };
}

/**
 * Percentile of each row inside the current view: the share of rows with an index <= its own.
 * Sorting once and binary-searching is O(n log n); the baseline filtered the whole array per row (O(n^2)).
 */
export function percentileMap(rows: ChildRecord[]): Map<string, number> {
  const n = rows.length;
  const sorted = rows.map((r) => r.fusedIndex).sort((a, b) => a - b);
  const upperBound = (value: number) => {
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (sorted[mid] <= value) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  return new Map(rows.map((r) => [r.id, (upperBound(r.fusedIndex) / n) * 100]));
}
