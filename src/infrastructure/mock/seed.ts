import type { Assessment, Cohort, Modality } from '@/features/assessments';
import type { User } from '@/features/auth';
import { riskFromScores, syntheticScores } from './scoring';

export interface StoredUser extends User {
  password: string;
}

const DAY = 86_400_000;

export const seedUsers: StoredUser[] = [
  { id: 'u1', email: 'demo@childprofile.dev', password: 'demo123', name: 'Aigerim Nurlan', jobTitle: 'Developmental specialist' },
];

export const seedCohorts: Cohort[] = [
  { id: 'c1', name: 'Kindergarten A (3-4 y)', color: '#4f46e5' },
  { id: 'c2', name: 'Kindergarten B (4-5 y)', color: '#0891b2' },
  { id: 'c3', name: 'Early-intervention centre', color: '#d97706' },
];


type Row = [code: string, cohortId: string, ageMonths: number, modalities: Modality[], status: Assessment['status'], followUpInDays: number, createdDaysAgo: number, reviewedDaysAgo: number | null];

const ALL: Modality[] = ['video', 'audio', 'questionnaire', 'motion'];

// All children are synthetic: pseudonymous codes only, no real personal data.
const rows: Row[] = [
  ['C-001', 'c1', 38, ALL, 'reviewed', -5, 14, 6],
  ['C-002', 'c1', 41, ['video', 'questionnaire'], 'processing', 2, 10, null],
  ['C-003', 'c1', 44, ['audio', 'questionnaire'], 'collected', 6, 8, null],
  ['C-004', 'c1', 36, ALL, 'reviewed', -2, 12, 2],
  ['C-005', 'c2', 52, ['video', 'audio', 'questionnaire'], 'processing', 1, 9, null],
  ['C-006', 'c2', 55, ['video'], 'collected', 9, 7, null],
  ['C-007', 'c2', 49, ALL, 'reviewed', -1, 11, 1],
  ['C-008', 'c2', 58, ['video', 'motion'], 'reviewed', -3, 6, 2],
  ['C-009', 'c3', 30, ALL, 'reviewed', -7, 20, 5],
  ['C-010', 'c3', 33, ['video', 'audio', 'motion'], 'processing', -1, 6, null],
  ['C-011', 'c3', 28, ['questionnaire'], 'collected', 5, 4, null],
  ['C-012', 'c3', 35, ['video', 'audio', 'questionnaire'], 'collected', 12, 3, null],
  ['C-013', 'c2', 47, ALL, 'reviewed', -4, 9, 2],
  ['C-014', 'c1', 40, ['audio', 'motion'], 'reviewed', -2, 5, 5],
];

export function createSeedAssessments(now = Date.now()): Assessment[] {
  return rows.map(([childCode, cohortId, ageMonths, modalities, status, due, created, reviewed], i) => {
    const scores = syntheticScores(childCode, modalities);
    return {
      id: `a${i + 1}`,
      cohortId,
      childCode,
      ageMonths,
      modalities,
      scores,
      risk: riskFromScores(scores),
      status,
      followUpDate: new Date(now + due * DAY).toISOString().slice(0, 10),
      createdAt: new Date(now - created * DAY).toISOString(),
      reviewedAt: reviewed === null ? null : new Date(now - reviewed * DAY).toISOString(),
    };
  });
}
