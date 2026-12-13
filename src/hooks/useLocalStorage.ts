import { useCallback, useState } from 'react';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private-mode failures; UI state stays in memory.
  }
}

/**
 * Reusable localStorage helper: read once for initial state, persist later via `persist`.
 * Keeps the runtime source of truth in React state (e.g. a reducer), not in a second hook state.
 */
export function useLocalStorage<T>(key: string, fallback: T) {
  const [initialValue] = useState(() => readStorage(key, fallback));

  const persist = useCallback(
    (value: T) => {
      writeStorage(key, value);
    },
    [key],
  );

  return {
    initialValue,
    persist,
  };
}
