/**
 * Tiny measurement hook used by the performance experiments (Assignment 2).
 * It only increments counters on `window.__perf`; it has no effect on behaviour.
 */
declare global {
  interface Window {
    __perf?: Record<string, number>;
  }
}

export function countRender(name: string): void {
  const counters = (window.__perf ??= {});
  counters[name] = (counters[name] ?? 0) + 1;
}
