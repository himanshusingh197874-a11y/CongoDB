"use client";

import { useEffect, useState } from "react";

interface FetchState<T> {
  url: string | null;
  data: T | null;
  error: string | null;
}

export function useFetch<T>(url: string | null) {
  const [state, setState] = useState<FetchState<T>>({ url: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;

    fetch(url)
      .then(async (res) => {
        const body = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setState({ url, data: null, error: body.error ?? "Something went wrong." });
          return;
        }
        setState({ url, data: body, error: null });
      })
      .catch(() => {
        if (!cancelled) setState({ url, data: null, error: "Couldn't reach the server. Check your connection." });
      });

    return () => {
      cancelled = true;
    };
  }, [url, attempt]);

  // haven't received a response for the current url yet
  const loading = state.url !== url;

  return {
    data: loading ? null : state.data,
    loading,
    error: loading ? null : state.error,
    retry: () => setAttempt((a) => a + 1),
  };
}
