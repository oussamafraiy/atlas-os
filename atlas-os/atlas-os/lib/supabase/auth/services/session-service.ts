import { createClient } from "../../client";
import { createClient as createServerClient } from "../../server";
import type { Session } from "@supabase/supabase-js";

export async function getClientSession(): Promise<Session | null> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getServerSession(): Promise<Session | null> {
  const supabase = await createServerClient();
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function refreshClientSession(): Promise<Session | null> {
  const supabase = createClient();
  const { data } = await supabase.auth.refreshSession();
  return data.session;
}

export function onSessionChange(callback: (session: Session | null) => void): () => void {
  const supabase = createClient();
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => subscription.unsubscribe();
}
