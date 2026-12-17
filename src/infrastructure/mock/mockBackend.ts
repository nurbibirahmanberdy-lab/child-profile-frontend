import { ApiError } from '@/core/errors';
import type { AuthApi, ProfilePatch } from '@/features/auth';
import {
  DOMAINS,
  DOMAIN_LABELS,
  MODALITIES,
  MODALITY_LABELS,
  type Assessment,
  type AssessmentsApi,
  type NewAssessment,
} from '@/features/assessments';
import type { Analytics, AnalyticsApi } from '@/features/dashboard';
import type { RecordsApi } from '@/features/records';
import type { RuntimeFlags } from './flags';
import { riskFromScores, syntheticScores } from './scoring';
import { createSeedRecords } from './records';
import { createSeedAssessments, seedCohorts, seedUsers, type StoredUser } from './seed';

export interface MockBackendOptions {
  /** Average artificial latency in ms. Use 0 in tests. */
  latencyMs?: number;
  flags: RuntimeFlags;
  random?: () => number;
  now?: () => number;
  /** Number of rows in the synthetic assessment registry (performance experiments). */
  registrySize?: number;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const publicUser = ({ password: _password, ...user }: StoredUser) => user;

/**
 * Adapters implementing the ports declared by the features.
 * They simulate a REST backend: latency, validation errors and random 503s.
 */
export function createMockBackend({ latencyMs = 450, flags, random = Math.random, now = Date.now, registrySize = 5000 }: MockBackendOptions) {
  const users = structuredClone(seedUsers);
  const cohorts = structuredClone(seedCohorts);
  let assessments: Assessment[] = createSeedAssessments(now());
  let counter = assessments.length;

  async function request<T>(handler: () => T): Promise<T> {
    if (latencyMs > 0) await sleep(latencyMs * (0.5 + random()));
    if (flags.simulateErrors && random() < 0.5) throw new ApiError(503, 'Service temporarily unavailable. Please retry.');
    return structuredClone(handler());
  }

  const userFromToken = (token: string): StoredUser => {
    const user = users.find((u) => `mock-token-${u.id}` === token);
    if (!user) throw new ApiError(401, 'Session expired. Please sign in again.');
    return user;
  };

  const authApi: AuthApi = {
    login: ({ email, password }) =>
      request(() => {
        const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        if (!user) throw new ApiError(401, 'Invalid email or password.');
        return { user: publicUser(user), token: `mock-token-${user.id}` };
      }),
    me: (token) => request(() => publicUser(userFromToken(token))),
    updateProfile: (token, patch: ProfilePatch) =>
      request(() => {
        const user = userFromToken(token);
        if (patch.name.length < 2) throw new ApiError(422, 'Name must have at least 2 characters.');
        user.name = patch.name;
        user.jobTitle = patch.jobTitle;
        return publicUser(user);
      }),
  };

  const findAssessment = (id: string): Assessment => {
    const assessment = assessments.find((t) => t.id === id);
    if (!assessment) throw new ApiError(404, 'Assessment not found.');
    return assessment;
  };

  const assessmentsApi: AssessmentsApi = {
    listCohorts: () => request(() => cohorts),
    listAssessments: () => request(() => assessments),
    createAssessment: (input: NewAssessment) =>
      request(() => {
        if (!cohorts.some((p) => p.id === input.cohortId)) throw new ApiError(422, 'Unknown cohort.');
        counter += 1;
        if (input.modalities.length === 0) throw new ApiError(422, 'Select at least one data modality.');
        if (input.ageMonths < 12 || input.ageMonths > 96) throw new ApiError(422, 'Age must be between 12 and 96 months.');
        if (assessments.some((a) => a.childCode === input.childCode)) throw new ApiError(409, 'This child code already exists.');
        const scores = syntheticScores(input.childCode, input.modalities);
        const assessment: Assessment = {
          id: `a${counter}`,
          ...input,
          scores,
          risk: riskFromScores(scores),
          status: 'collected',
          createdAt: new Date(now()).toISOString(),
          reviewedAt: null,
        };
        assessments = [...assessments, assessment];
        return assessment;
      }),
    updateStatus: (id, status) =>
      request(() => {
        const assessment = findAssessment(id);
        assessment.status = status;
        assessment.reviewedAt = status === 'reviewed' ? new Date(now()).toISOString() : null;
        return assessment;
      }),
    removeAssessment: (id) =>
      request(() => {
        findAssessment(id);
        assessments = assessments.filter((t) => t.id !== id);
        return { id };
      }),
  };

  const analyticsApi: AnalyticsApi = {
    getAnalytics: () =>
      request((): Analytics => {
                const done = assessments.filter((t) => t.status === 'reviewed');
        const days = Array.from({ length: 7 }, (_, i) => new Date(now() - (6 - i) * 86_400_000));
        const count = (pick: (a: Assessment) => boolean) => assessments.filter(pick).length;
        const mean = (values: number[]) => (values.length === 0 ? 0 : Math.round(values.reduce((x, y) => x + y, 0) / values.length));
        return {
          summary: {
            total: assessments.length,
            reviewed: done.length,
            flagged: count((a) => a.status !== 'reviewed' && a.risk === 'high'),
            reviewRate: assessments.length === 0 ? 0 : done.length / assessments.length,
          },
          byStatus: [
            { label: 'Collected', value: count((a) => a.status === 'collected') },
            { label: 'Processing', value: count((a) => a.status === 'processing') },
            { label: 'Reviewed', value: done.length },
          ],
          reviewedPerDay: days.map((day) => ({
            label: day.toLocaleDateString('en-GB', { weekday: 'short' }),
            value: done.filter((a) => a.reviewedAt?.slice(0, 10) === day.toISOString().slice(0, 10)).length,
          })),
          byCohort: cohorts.map((c) => ({ label: c.name.split(' ')[0] + ' ' + (c.name.split(' ')[1] ?? ''), value: count((a) => a.cohortId === c.id) })),
          domainProfile: DOMAINS.map((d) => ({ label: DOMAIN_LABELS[d], value: mean(assessments.map((a) => a.scores[d])) })),
          modalityCoverage: MODALITIES.map((m) => ({ label: MODALITY_LABELS[m], value: count((a) => a.modalities.includes(m)) })),
        };
      }),
  };

  // The registry is generated once and served from memory (see records.ts: synthetic data).
  const registry = createSeedRecords(registrySize, now());
  const recordsApi: RecordsApi = { listRecords: () => request(() => registry) };

  return { authApi, assessmentsApi, analyticsApi, recordsApi };
}
