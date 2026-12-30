export interface LocalStore<T> {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  /** With `temporary`, the value is forgotten when the browser tab closes. */
  set: (value: T, options?: { temporary?: boolean }) => void;
  /** Like `set`, but keeps the value temporary if it already was. */
  update: (value: T) => void;
}

/**
 * A value kept in localStorage, for use with useSyncExternalStore. Open tabs
 * stay in sync, and the value still works in memory if storage is blocked.
 */
export function createLocalStore<T>(key: string, fallback: T, isValid: (value: unknown) => value is T): LocalStore<T> {
  const listeners = new Set<() => void>();
  let current = fallback;
  let loaded = false;

  const read = (): T => {
    try {
      const raw = sessionStorage.getItem(key) ?? localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  };

  const notify = () => listeners.forEach((listener) => listener());

  const onStorage = (event: StorageEvent) => {
    if (event.key !== key && event.key !== null) return;
    current = read();
    notify();
  };

  const isTemporary = () => {
    try {
      return sessionStorage.getItem(key) !== null;
    } catch {
      return false;
    }
  };

  const set: LocalStore<T>["set"] = (value, { temporary = false } = {}) => {
    current = value;
    loaded = true;
    try {
      const [target, other] = temporary ? [sessionStorage, localStorage] : [localStorage, sessionStorage];
      other.removeItem(key);
      target.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is blocked or full: keep the in-memory value for this visit.
    }
    notify();
  };

  return {
    subscribe(listener) {
      if (listeners.size === 0) window.addEventListener("storage", onStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot() {
      if (!loaded) {
        current = read();
        loaded = true;
      }
      return current;
    },
    getServerSnapshot: () => fallback,
    set,
    update: (value) => set(value, { temporary: isTemporary() }),
  };
}
