/**
 * Atlas OS — Auth Rate Limiter
 *
 * In-memory rate limiter for authentication endpoints.
 * Prevents brute-force attacks and email enumeration.
 *
 * In production, replace with Redis-based rate limiting.
 */

const WINDOW_MS = 60_000; // 1 minute window
const MAX_ATTEMPTS = 5;    // max attempts per window

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Cleanup stale entries every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store) {
      if (entry.resetAt < now) store.delete(key);
    }
  }, 300_000);
}

export function checkRateLimit(key: string): { allowed: boolean; remaining: number; resetInMs: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_ATTEMPTS - 1, resetInMs: WINDOW_MS };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, remaining: 0, resetInMs: entry.resetAt - now };
  }

  entry.count += 1;
  return { allowed: true, remaining: MAX_ATTEMPTS - entry.count, resetInMs: entry.resetAt - now };
}

export function getRateLimitKey(ip: string, action: string): string {
  return `auth:${action}:${ip}`;
}