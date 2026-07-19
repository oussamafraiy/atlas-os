"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import type { ServiceResult } from "./types";

interface UseStoreInitOptions<T> {
  fetchFn: () => Promise<ServiceResult<T[]>>;
  onSuccess: (data: T[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  enabled?: boolean;
}

export function useStoreInit<T>({
  fetchFn,
  onSuccess,
  setLoading,
  setError,
  enabled = true,
}: UseStoreInitOptions<T>) {
  const [isLoading, setIsLoading] = useState(true);

  const optsRef = useRef({ fetchFn, onSuccess, setLoading, setError });

  useEffect(() => {
    optsRef.current = { fetchFn, onSuccess, setLoading, setError };
  });

  useEffect(() => {
    if (!enabled) return;

    let mounted = true;

    async function load() {
      setIsLoading(true);

      try {
        const result = await optsRef.current.fetchFn();
        if (!mounted) return;
        if (result.success) {
          optsRef.current.onSuccess(result.data as T[]);
        } else {
          optsRef.current.setError(result.error);
        }
      } catch (err) {
        if (!mounted) return;
        const message = err instanceof Error ? err.message : "An unexpected error occurred";
        optsRef.current.setError(message);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    load();
    return () => { mounted = false; };
  }, [enabled]);

  const refetch = useCallback(async () => {
    setIsLoading(true);

    try {
      const result = await optsRef.current.fetchFn();
      if (result.success) {
        optsRef.current.onSuccess(result.data as T[]);
      } else {
        optsRef.current.setError(result.error);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred";
      optsRef.current.setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { isLoading, refetch };
}
