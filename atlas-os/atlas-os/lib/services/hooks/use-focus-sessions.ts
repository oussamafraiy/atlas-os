"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { FocusSessionRepository } from "../repositories/focus-sessions.repository";
import type { FocusSessionRow } from "../repositories/focus-sessions.repository";
import type { QueryParams, PaginatedResult } from "../types";

const defaultParams: QueryParams = {
  pagination: { page: 1, pageSize: 50 },
  sort: [{ field: "created_at", direction: "desc" }],
  filters: [{ field: "deleted_at", operator: "is", value: null }],
  searchFields: ["title"],
};

export function useFocusSessions(params?: Partial<QueryParams>) {
  const [data, setData] = useState<FocusSessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PaginatedResult<FocusSessionRow> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const query: QueryParams = {
      ...defaultParams,
      ...params,
      filters: [...(defaultParams.filters ?? []), ...(params?.filters ?? [])],
    };

    async function load() {
      const supabase = createClient();
      const repo = new FocusSessionRepository(supabase);
      const res = await repo.getAll(query);

      if (!mountedRef.current) return;

      if (res.success) {
        setData(res.data);
        setResult(res);
        setError(null);
      } else {
        setError(res.error);
      }
      setLoading(false);
    }

    load();
    return () => { mountedRef.current = false; };
  }, [params]);

  return { data, loading, error, result };
}
