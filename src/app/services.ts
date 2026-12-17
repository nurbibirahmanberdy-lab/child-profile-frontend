import { createBrowserStorage, type StorageService } from '@/core/storage';
import type { AuthExtra } from '@/features/auth';
import type { DashboardExtra } from '@/features/dashboard';
import type { AssessmentsExtra } from '@/features/assessments';
import type { RecordsExtra } from '@/features/records';
import { createFlags, createMockBackend, type RuntimeFlags } from '@/infrastructure/mock';

/**
 * Dependency container (composition root).
 * Each feature declares the small interface it needs; the container satisfies all of them.
 * Swapping the mock backend for a real REST client only changes this file.
 */
export type Services = AuthExtra & AssessmentsExtra & DashboardExtra & RecordsExtra;

export interface ServicesOptions {
  storage?: StorageService;
  flags?: RuntimeFlags;
  latencyMs?: number;
  registrySize?: number;
}

export function createServices(options: ServicesOptions = {}): { services: Services; flags: RuntimeFlags } {
  const flags = options.flags ?? createFlags();
  const storage = options.storage ?? createBrowserStorage();
  const backend = createMockBackend({ flags, latencyMs: options.latencyMs, registrySize: options.registrySize });
  return { services: { ...backend, storage }, flags };
}
