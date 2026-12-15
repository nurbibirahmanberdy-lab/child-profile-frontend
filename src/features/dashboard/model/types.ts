export interface Analytics {
  summary: {
    total: number;
    reviewed: number;
    /** High model-estimated risk and not yet reviewed by a specialist. */
    flagged: number;
    reviewRate: number;
  };
  byStatus: { label: string; value: number }[];
  reviewedPerDay: { label: string; value: number }[];
  byCohort: { label: string; value: number }[];
  /** Mean fused developmental index per domain (0-100). */
  domainProfile: { label: string; value: number }[];
  /** Number of cases that include each data modality. */
  modalityCoverage: { label: string; value: number }[];
}
