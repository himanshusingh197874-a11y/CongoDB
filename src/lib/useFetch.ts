"use client";

import { useEffect, useState } from "react";

interface FetchState<T> {
  key: string;
  data: T | null;
  error: string | null;
}

export function useFetch<T>(url: string) {
  const [state, setState] = useState<FetchState<T>>({ key: "", data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  const key = `${attempt}:${url}`;

  useEffect(() => {
    const controller = new AbortController();

    fetch(url, { signal: controller.signal })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) {
          setState({ key, data: null, error: body.error ?? "Something went wrong." });
          return;
        }
        setState({ key, data: body, error: null });
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({ key, data: null, error: "Couldn't reach the server. Check your connection." });
      });

    return () => {
      controller.abort();
    };
  }, [url, key]);

  // haven't received a response for the current url/attempt yet
  const loading = state.key !== key;

  return {
    data: loading ? null : state.data,
    loading,
    error: loading ? null : state.error,
    retry: () => setAttempt((a) => a + 1),
  };
}
