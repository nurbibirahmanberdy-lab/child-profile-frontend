import type { ChildRecord } from '../model/types';

/** Port: what the records feature needs from a backend. */
export interface RecordsApi {
  listRecords(): Promise<ChildRecord[]>;
}
