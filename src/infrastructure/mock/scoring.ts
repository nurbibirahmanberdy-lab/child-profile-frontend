import type { DomainScores, Modality, RiskLevel } from '@/features/assessments';

/**
 * SYNTHETIC stand-in for the multimodal model. It produces deterministic, plausible-looking
 * numbers from a child code so the UI can be demonstrated. It is NOT a real model and the
 * values have no clinical meaning.
 */
function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

export function syntheticScores(childCode: string, modalities: Modality[]): DomainScores {
  const h = hash(childCode);
  const bonus = Math.max(0, modalities.length - 1) * 2; // more modalities, slightly more confident index
  const value = (shift: number) => Math.min(98, 48 + ((h >>> shift) % 46) + bonus);
  return { motor: value(0), language: value(7), social: value(14), cognitive: value(21) };
}

export function riskFromScores(scores: DomainScores): RiskLevel {
  const lowest = Math.min(...Object.values(scores));
  return lowest < 58 ? 'high' : lowest < 68 ? 'medium' : 'low';
}
