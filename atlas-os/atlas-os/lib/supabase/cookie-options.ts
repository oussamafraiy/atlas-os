import type { CookieOptions } from "@supabase/ssr";

/**
 * Hardened cookie attributes applied to every Supabase auth cookie
 * (access token, refresh token, etc.) set by the server, middleware, and
 * auth callback.
 *
 * - httpOnly: true  → tokens are not readable by client-side JS (XSS-safe).
 * - secure: true    → only sent over HTTPS (disabled on http/dev).
 * - sameSite: "lax" → CSRF-protected while still allowing the OAuth
 *                     cross-site callback redirect to carry the cookie.
 *                     ("strict" would break the Supabase callback.)
 * - path: "/"       → available app-wide.
 *
 * `maxAge` is intentionally left to Supabase's own value (driven by the
 * project's JWT / refresh-token expiry) so server and client stay in sync.
 */
export const secureCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
