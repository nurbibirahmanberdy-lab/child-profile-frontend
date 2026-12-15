/** Mutable switches read by the mock backend on every request. */
export interface RuntimeFlags {
  simulateErrors: boolean;
}

export const createFlags = (): RuntimeFlags => ({ simulateErrors: false });
