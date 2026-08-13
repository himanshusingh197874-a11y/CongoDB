"use client";

import { useEffect, useRef, useState } from "react";

// resetKey lets a caller force the debounced value to snap to the latest
// value immediately (e.g. when switching tabs) instead of waiting out the
// delay with a stale value from the previous tab.
export function useDebouncedValue<T>(value: T, delayMs: number, resetKey?: unknown): T {
  const [debounced, setDebounced] = useState(value);
  const prevKey = useRef(resetKey);

  useEffect(() => {
    if (resetKey !== prevKey.current) {
      prevKey.current = resetKey;
      setDebounced(value);
      return;
    }
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs, resetKey]);

  return debounced;
}
