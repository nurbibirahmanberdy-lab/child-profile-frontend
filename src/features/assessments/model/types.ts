export type AssessmentStatus = 'collected' | 'processing' | 'reviewed';
export type RiskLevel = 'low' | 'medium' | 'high';
export type Modality = 'video' | 'audio' | 'questionnaire' | 'motion';
export type Domain = 'motor' | 'language' | 'social' | 'cognitive';

export interface Cohort {
  id: string;
  name: string;
  color: string;
}

/** Fused (multimodal) developmental index per domain, 0-100. */
export type DomainScores = Record<Domain, number>;

/**
 * One child's assessment case. The child is identified by a pseudonymous code only.
 * Scores and risk come from the backend (model output); the UI never computes them.
 */
export interface Assessment {
  id: string;
  cohortId: string;
  childCode: string;
  ageMonths: number;
  modalities: Modality[];
  scores: DomainScores;
  risk: RiskLevel;
  status: AssessmentStatus;
  followUpDate: string;
  createdAt: string;
  reviewedAt: string | null;
}

export interface NewAssessment {
  cohortId: string;
  childCode: string;
  ageMonths: number;
  modalities: Modality[];
  followUpDate: string;
}

export const STATUS_LABELS: Record<AssessmentStatus, string> = {
  collected: 'Data collected',
  processing: 'Model processing',
  reviewed: 'Specialist reviewed',
};

export const STATUS_ORDER: AssessmentStatus[] = ['collected', 'processing', 'reviewed'];

export const MODALITIES: Modality[] = ['video', 'audio', 'questionnaire', 'motion'];
export const MODALITY_LABELS: Record<Modality, string> = {
  video: 'Video',
  audio: 'Audio',
  questionnaire: 'Questionnaire',
  motion: 'Motion sensors',
};

export const DOMAINS: Domain[] = ['motor', 'language', 'social', 'cognitive'];
export const DOMAIN_LABELS: Record<Domain, string> = {
  motor: 'Motor',
  language: 'Language',
  social: 'Social',
  cognitive: 'Cognitive',
};
