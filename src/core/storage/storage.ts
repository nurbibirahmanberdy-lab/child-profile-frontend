/** Abstraction over persistent key-value storage (port). */
export interface StorageService {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

/** localStorage-backed implementation. Failures never crash the app. */
export function createBrowserStorage(prefix = 'childprofile:'): StorageService {
  return {
    get<T>(key: string): T | null {
      try {
        const raw = window.localStorage.getItem(prefix + key);
        return raw === null ? null : (JSON.parse(raw) as T);
      } catch {
        return null;
      }
    },
    set<T>(key: string, value: T) {
      try {
        window.localStorage.setItem(prefix + key, JSON.stringify(value));
      } catch {
        /* storage may be full or blocked; the app keeps working without persistence */
      }
    },
    remove(key: string) {
      try {
        window.localStorage.removeItem(prefix + key);
      } catch {
        /* ignore */
      }
    },
  };
}

/** In-memory implementation used by tests. */
export function createMemoryStorage(): StorageService {
  const data = new Map<string, string>();
  return {
    get<T>(key: string): T | null {
      const raw = data.get(key);
      return raw === undefined ? null : (JSON.parse(raw) as T);
    },
    set<T>(key: string, value: T) {
      data.set(key, JSON.stringify(value));
    },
    remove(key: string) {
      data.delete(key);
    },
  };
}
