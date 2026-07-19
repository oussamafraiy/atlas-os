import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser client. Cookies here are NOT httpOnly (the client SDK must read the
 * session), but we still enforce SameSite=Lax and Secure (over HTTPS) to limit
 * CSRF and plaintext transmission. The server clients use httpOnly+SameSite
 * via `secureCookieOptions`.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: {
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      },
    }
  );
}
