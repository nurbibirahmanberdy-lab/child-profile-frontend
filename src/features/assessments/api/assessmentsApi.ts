import type { NewAssessment, Cohort, Assessment, AssessmentStatus } from '../model/types';

/** Port: what the assessments feature needs from a backend. */
export interface AssessmentsApi {
  listCohorts(): Promise<Cohort[]>;
  listAssessments(): Promise<Assessment[]>;
  createAssessment(input: NewAssessment): Promise<Assessment>;
  updateStatus(id: string, status: AssessmentStatus): Promise<Assessment>;
  removeAssessment(id: string): Promise<{ id: string }>;
}
