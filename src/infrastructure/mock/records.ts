import type { ChildRecord, DomainKey, RiskLevel, RecordStatus } from '@/features/records';

/** Small deterministic PRNG so that every run (and every build) sees identical data. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SITES = ['Astana North', 'Astana South', 'Almaty Centre', 'Shymkent', 'Karaganda', 'Aktobe'];
const STATUSES: RecordStatus[] = ['collected', 'processing', 'reviewed'];

/**
 * SYNTHETIC registry rows for the performance experiments. Not real children, not a real model:
 * child codes are sequential pseudonyms and the scores are random numbers.
 */
export function createSeedRecords(count: number, now: number, seed = 2026): ChildRecord[] {
  const rnd = mulberry32(seed);
  const pick = (from: number, span: number) => Math.round(from + rnd() * span);
  return Array.from({ length: count }, (_, i) => {
    const scores = {} as Record<DomainKey, number>;
    const base = 45 + rnd() * 40;
    for (const key of ['motor', 'language', 'social', 'cognitive'] as DomainKey[]) scores[key] = Math.max(20, Math.min(99, Math.round(base + (rnd() - 0.5) * 30)));
    const values = Object.values(scores);
    const lowest = Math.min(...values);
    const risk: RiskLevel = lowest < 50 ? 'high' : lowest < 62 ? 'medium' : 'low';
    return {
      id: `R-${String(i + 1).padStart(5, '0')}`,
      childCode: `C-${String(i + 1).padStart(5, '0')}`,
      site: SITES[Math.floor(rnd() * SITES.length)],
      ageMonths: pick(24, 60),
      modalityCount: pick(1, 3),
      scores,
      fusedIndex: Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10,
      risk,
      status: STATUSES[Math.floor(rnd() * STATUSES.length)],
      lastAssessment: new Date(now - pick(1, 540) * 86_400_000).toISOString(),
    };
  });
}
