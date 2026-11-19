"use client";

import { useEffect, useState } from "react";

/**
 * Hook for persisting client-side UI preferences in localStorage.
 * Initial state defaults to `defaultValue` to avoid SSR hydration mismatch,
 * and synchronizes with localStorage on mount and state change.
 */
export function usePersistentState<T>(
  key: string,
  defaultValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(defaultValue);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        setValue(JSON.parse(item) as T);
      }
    } catch {
      // Gracefully ignore JSON parse or localStorage access errors (e.g. private mode)
    }
  }, [key]);

  const updateValue = (newValue: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const resolved =
        typeof newValue === "function"
          ? (newValue as (prev: T) => T)(prev)
          : newValue;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // Gracefully ignore quota or localStorage access errors
      }
      return resolved;
    });
  };

  return [value, updateValue];
}
