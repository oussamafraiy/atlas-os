"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "../../client";
import type { Session } from "@supabase/supabase-js";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const refreshSession = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.refreshSession();
    setSession(data.session);
  }, []);

  return { session, isLoading, refreshSession };
}
