"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { CalendarEventRepository } from "../repositories/calendar.repository";
import type { CalendarEventRow } from "../repositories/calendar.repository";
import type { QueryParams, PaginatedResult } from "../types";

const defaultParams: QueryParams = {
  pagination: { page: 1, pageSize: 100 },
  sort: [{ field: "start_time", direction: "asc" }],
  filters: [{ field: "deleted_at", operator: "is", value: null }],
  searchFields: ["title"],
};

export function useCalendarEvents(params?: Partial<QueryParams>) {
  const [data, setData] = useState<CalendarEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PaginatedResult<CalendarEventRow> | null>(null);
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
      const repo = new CalendarEventRepository(supabase);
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
