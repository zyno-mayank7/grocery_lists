import { useState, useEffect, useCallback } from 'react';

/**
 * Safely persists state to localStorage and recovers from missing,
 * inaccessible, or corrupted JSON data without crashing.
 *
 * @template T
 * @param {string} key
 * @param {T | (() => T)} initialValue
 * @param {(parsed: unknown) => boolean} [validator] Optional type guard for parsed data
 */
export function useLocalStorage(key, initialValue, validator) {
  const resolveInitial = useCallback(() => {
    return typeof initialValue === 'function' ? initialValue() : initialValue;
  }, [initialValue]);

  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === 'undefined') {
      return resolveInitial();
    }
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        return resolveInitial();
      }
      const parsed = JSON.parse(raw);
      if (validator && !validator(parsed)) {
        return resolveInitial();
      }
      return parsed;
    } catch {
      return resolveInitial();
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore quota/private-browsing write errors so UI stays responsive
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
