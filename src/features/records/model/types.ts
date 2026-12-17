export type RiskLevel = 'low' | 'medium' | 'high';
export type RecordStatus = 'collected' | 'processing' | 'reviewed';
export type DomainKey = 'motor' | 'language' | 'social' | 'cognitive';

export const DOMAIN_KEYS: DomainKey[] = ['motor', 'language', 'social', 'cognitive'];

/** One row of the assessment registry. Synthetic data, pseudonymous child code only. */
export interface ChildRecord {
  id: string;
  childCode: string;
  site: string;
  ageMonths: number;
  modalityCount: number;
  scores: Record<DomainKey, number>;
  /** Fused multimodal developmental index (mean of the four domains), 0-100. */
  fusedIndex: number;
  risk: RiskLevel;
  status: RecordStatus;
  lastAssessment: string;
}

export type SortKey = 'childCode' | 'site' | 'ageMonths' | 'fusedIndex' | 'risk' | 'lastAssessment';
export interface SortState {
  key: SortKey;
  dir: 'asc' | 'desc';
}

export interface RecordStats {
  count: number;
  mean: number;
  median: number;
  p90: number;
  highRiskShare: number;
  histogram: { label: string; value: number }[];
}
