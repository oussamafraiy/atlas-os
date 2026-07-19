# Phase 11 — Security Audit Report

**Date:** 2026-07-18
**Scope:** Production security posture (auth, RLS, JWT, secrets, CSP, XSS, CSRF, SQLi, dependencies, env vars, permissions).
**Stack:** Next.js 16.2.10 · React 19.2.4 · Supabase (Postgres + Auth) · Zustand 5 · Zod 4.

> No new features were written. This is an audit only. Findings reference exact files/lines.

---

## Critical

**None identified.**

The application's core trust boundary is well-built: RLS is enabled on every table, default-deny is enforced, and the service-role key is never shipped to the browser.

---

## High

**H1 — No Content-Security-Policy (CSP) or security headers configured.**
`next.config.ts` defines only `reactCompiler: true` and no `headers`. There is no CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy`.
- Impact: Pages are unprotected against clickjacking (`X-Frame-Options`) and have no defense-in-depth against XSS/data injection via `frame-ancestors`/`default-src`.
- Location: `next.config.ts:1`.
- Note: XSS risk is currently low (see Medium M2) but CSP is the standard mitigation and should be present before production.

**H2 — Auth callback allows open redirect via unvalidated `next` parameter.**
`app/auth/callback/route.ts:8` reads `next` from the query string and redirects to `new URL(next, origin)` (line 52) without verifying it is a same-origin/local path. An attacker can craft `?next=//evil.com` (or absolute URL) to redirect victims after OAuth login.
- Impact: Phishing / credential-harvesting redirection post-authentication.
- Location: `app/auth/callback/route.ts:8,52`.

---

## Medium

**M1 — Supabase auth cookies have no explicit `secure`/`sameSite`/`httpOnly` attributes.**
Both `lib/supabase/server.ts` and `middleware.ts` use `@supabase/ssr` cookie handling without specifying `cookieOptions` (secure, `sameSite: "lax"`, path). The cookie store (`getAll`/`setAll`) forwards whatever Supabase emits. If the Supabase project's cookie config is not hardened (e.g. `secure` only in prod, `sameSite` unset), sessions could be exposed to CSRF or sent over insecure contexts.
- Impact: Potential CSRF / cookie leakage.
- Location: `lib/supabase/server.ts:11-20`, `middleware.ts:54-67`.
- Note: There are no mutating API routes (only `app/auth/callback/route.ts`), so CSRF exploit surface is currently limited, but this should be locked down.

**M2 — No `loading.tsx`/`error.tsx` boundaries (defense-in-depth only).**
Not a direct vuln, but unhandled server errors in authenticated routes can leak stack traces. Listed here for completeness of the env-var/error-handling review. (See Perf report for detail.)

**M3 — `createAdminClient` (service-role) is present but unused in app code; guard is implicit.**
`lib/supabase/admin.ts` builds a client with `SUPABASE_SERVICE_ROLE_KEY` and `autoRefreshToken: false`, `persistSession: false` — correct for server-only use. It is currently only imported by tests, so no production exposure. However, the function reads the key unconditionally and would bypass all RLS if ever called from a route reachable by end users. There is no allowlist guarding where it may be used.
- Impact: Latent privilege-escalation risk if `createAdminClient` is later wired into a client-exposed path.
- Location: `lib/supabase/admin.ts:3-14`.

**M4 — RLS helper functions use `SECURITY DEFINER` (by design) — verify no privilege escalation.**
`supabase/security/helper_functions.sql` defines `is_workspace_member`, `has_min_workspace_role`, `get_user_workspace_ids`, etc. as `SECURITY DEFINER`. This is intentional (avoids recursive RLS), but `SECURITY DEFINER` functions execute with the definer's privileges; any future modification that introduces user-controllable logic (e.g. dynamic role comparison against a client-supplied value) would bypass RLS. Currently the functions only read `auth.uid()` and fixed role weights — safe.
- Impact: None today; flagged for change-control review.
- Location: `supabase/security/helper_functions.sql:59,78,99,120,136,155,173,191,201,211,222,232,245,266`.

---

## Low

**L1 — `workspace_members_update` policy cannot prevent an admin self-promoting/demoting.** Comment at `policies.sql:223-226` claims the `WITH CHECK` prevents self-role change, but the `USING` clause permits admins to see/update their own row and the `WITH CHECK` `CASE` returns `true` for `has_min_workspace_role(...,'admin') AND user_id <> auth.uid()`. An admin editing *their own* row hits the `user_id = auth.uid()` branch (also `true`), so an admin **can** change their own role. This is a role-escalation gap (e.g. admin → owner if owner role exists). The policy does not actually block self-role edits.
- Location: `supabase/security/policies.sql:203-222`.
- Severity Low because admins are trusted and owner/role enum behavior depends on app logic, but should be tightened (`WHEN user_id = auth.uid() THEN role IS NOT DISTINCT FROM current_role`).

**L2 — `workspace_members_delete` permits the last admin to be removed** without a BEFORE trigger guard (acknowledged in `policies.sql:236-238`). Orphaned workspace risk, not a confidentiality issue.

**L3 — `notifications_insert_system` policy** allows `user_id = auth.uid()` on INSERT (`policies.sql:62-64`), meaning any user can forge notifications for themselves. Low impact (self-only) but violates the "system creates notifications" intent; should use a `SECURITY DEFINER` function.

**L4 — Dependency vulnerability: `postcss < 8.5.10` (moderate).** `npm audit` reports 2 moderate vulns (PostCSS XSS via unescaped `</style>` in CSS stringify output). Pulled in transitively by `next`. Fix via `npm audit fix` (non-breaking for postcss) — do **not** run `--force` (it would downgrade Next to v9).
- Location: `node_modules/next/node_modules/postcss`.

**L5 — `middleware.ts` allows all `/api` paths without auth** (`middleware.ts:37`). Safe today because no API routes exist, but if routes are added later they will be unauthenticated by default.

**L6 — `.env*` fully gitignored** (good). No `.env` files are tracked, and no hardcoded secrets were found in source. The example file correctly labels the service-role key as server-only. No action required; noted as a positive.

---

## Recommendations (prioritized, no features)

1. **Add security headers + CSP** in `next.config.ts` via the `headers()` export: `Content-Security-Policy` (`default-src 'self'`; `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. (Addresses H1.)
2. **Validate the `next` redirect** in `app/auth/callback/route.ts`: only allow relative paths starting with `/` and reject anything containing `://` or `//`. (Addresses H2.)
3. **Harden auth cookies**: pass explicit `cookieOptions` (`secure: true` in prod, `sameSite: "lax"`, `path: "/"`, `httpOnly: true`) to both server and middleware Supabase clients. (Addresses M1.)
4. **Constrain `createAdminClient`**: add a runtime guard (e.g. only callable inside a server-only module / never imported by `"use client"` code) and document that it bypasses RLS. Consider removing it until a real server-only use case exists. (Addresses M3.)
5. **Tighten `workspace_members_update`** so admins cannot change their own `role` (compare against the row's prior role in a `WITH CHECK`/`USING` expression). (Addresses L1.)
6. **Add a BEFORE DELETE trigger** preventing removal of the last `owner`/`admin` of a workspace. (Addresses L2.)
7. **Fix notifications INSERT** via a `SECURITY DEFINER` function so users cannot forge notifications. (Addresses L3.)
8. **Run `npm audit fix`** (without `--force`) to patch the transitive `postcss` moderate advisory. (Addresses L4.)
9. **Add a default-deny matcher note** for future `/api` routes, or explicitly list allowed public API paths in middleware. (Addresses L5.)
10. **Add `loading.tsx`/`error.tsx`** to authenticated route segments to avoid leaking stack traces. (Addresses M2.)

### Positive findings (no action)
- RLS enabled on **all 35+ tables** with consistent default-deny and workspace/user ownership checks.
- Service-role key is server-only and never referenced in `app/` or client bundles.
- No raw SQL / `rpc` / string-concatenated queries in the repository layer (all queries go through typed Supabase client → parameterized).
- No `dangerouslySetInnerHTML` usages (no stored-XSS sink identified).
- No secrets committed to git; `.env*` ignored.
- Middleware + server layout both enforce auth (`middleware.ts`, `app/(app)/layout.tsx:11-14`).
