"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isHydrated, setIsHydrated] = useState(false);

  // Keep a ref always pointing at the latest stored value so setValue
  // never reads a stale closure snapshot.
  const latestRef = useRef<T>(storedValue);
  latestRef.current = storedValue;

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        const parsed = JSON.parse(item);
        latestRef.current = parsed;
        setStoredValue(parsed);
      }
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
    }
    setIsHydrated(true);
  }, [key]);

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        // Use functional setState so React's queue always chains correctly,
        // then sync the result to localStorage via the ref.
        setStoredValue((prev) => {
          const valueToStore = value instanceof Function ? value(prev) : value;
          latestRef.current = valueToStore;
          try {
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
          } catch (e) {
            console.warn(`Error writing localStorage key "${key}":`, e);
          }
          return valueToStore;
        });
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key] // no longer depends on storedValue — uses prev inside setState
  );

  const removeValue = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
      latestRef.current = initialValue;
      setStoredValue(initialValue);
    } catch (error) {
      console.warn(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue, isHydrated] as const;
}
