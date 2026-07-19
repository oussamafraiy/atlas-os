"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

interface RealtimeOptions<T> {
  table: string;
  schema?: string;
  filter?: string;
  onInsert?: (payload: T) => void;
  onUpdate?: (payload: T) => void;
  onDelete?: (payload: { id: string }) => void;
  enabled?: boolean;
}

export function useRealtimeSubscription<T extends { id: string }>({
  table,
  schema = "public",
  filter,
  onInsert,
  onUpdate,
  onDelete,
  enabled = true,
}: RealtimeOptions<T>) {
  const supabase = useRef(createClient());

  useEffect(() => {
    if (!enabled) return;

    const channel = supabase.current
      .channel(`${schema}:${table}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema, table, filter },
        (payload) => { onInsert?.(payload.new as T); }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema, table, filter },
        (payload) => { onUpdate?.(payload.new as T); }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema, table, filter },
        (payload) => { onDelete?.({ id: payload.old.id }); }
      )
      .subscribe();

    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      supabase.current.removeChannel(channel);
    };
  }, [table, schema, filter, enabled, onInsert, onUpdate, onDelete]);
}
