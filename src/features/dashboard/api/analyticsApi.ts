import type { Analytics } from '../model/types';

/** Port: the dashboard only knows it can ask for pre-computed analytics. */
export interface AnalyticsApi {
  getAnalytics(): Promise<Analytics>;
}
