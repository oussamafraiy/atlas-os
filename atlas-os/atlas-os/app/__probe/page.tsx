import { createClient } from "@/lib/supabase/server";

export default async function Probe() {
  const start = Date.now();
  let result = "pending";
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    result = `resolved in ${Date.now() - start}ms user=${data.user ? "yes" : "null"}`;
  } catch (e) {
    result = `threw in ${Date.now() - start}ms: ${(e as Error).message}`;
  }
  return <pre>{result}</pre>;
}
