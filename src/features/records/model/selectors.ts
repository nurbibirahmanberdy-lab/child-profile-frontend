import type { RecordsState } from './recordsSlice';

type WithRecords = { records: RecordsState };

export const selectRecords = (state: WithRecords) => state.records.items;
export const selectRecordsStatus = (state: WithRecords) => state.records.status;
export const selectRecordsError = (state: WithRecords) => state.records.error;
