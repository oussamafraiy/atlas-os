# Atlas OS — Authentication Architecture

## Overview

Atlas OS uses **Supabase Auth** with **Next.js SSR** for authentication. The architecture follows Supabase official best practices: server-side session management via HTTP-only cookies, middleware-based route protection, and client-side reactivity via an AuthProvider context.

---

## Architecture

```
                  ┌─────────────────────────────────┐
                  │         Supabase Auth            │
                  │  (email/password, OAuth, SSR)    │
                  └──────────┬──────────────────────┘
                             │
              ┌──────────────┴──────────────┐
              │                             │
     ┌────────▼────────┐          ┌─────────▼─────────┐
     │  Next.js Edge   │          │  Server Actions   │
     │  Middleware      │          │  (app/auth/       │
     │  (middleware.ts) │          │   actions.ts)     │
     └────────┬────────┘          └─────────┬─────────┘
              │                             │
     ┌────────▼────────┐          ┌─────────▼─────────┐
     │  Protected      │          │  Auth Pages       │
     │  Routes         │          │  (login, signup,  │
     │  (app/(app)/)   │          │   reset, etc.)    │
     └────────┬────────┘          └───────────────────┘
              │
     ┌────────▼────────┐
     │  AuthProvider   │
     │  (React Context)│
     └─────────────────┘
```

## User Flow

```
  Unauthenticated → Sign Up → Verify Email → Auto-Provision → Dashboard
       ↓                                                         │
    Login ←──────────────────────────────────────────────────────┘
       ↓
  (Session Expired) → Middleware redirects to Login
```

### Detailed Flow

1. **Sign Up** (`/auth/signup`): User submits email + password + display name.
   - Server action calls `supabase.auth.signUp()`.
   - Supabase sends verification email.
   - User is redirected to `/auth/verify`.

2. **Email Verification**: User clicks link in email.
   - Link redirects to `/auth/callback?code=...`.
   - Callback route exchanges code for session via `exchangeCodeForSession()`.
   - PostgreSQL trigger `handle_new_user()` auto-creates profile, workspace, and membership.
   - User is redirected to `/dashboard`.

3. **Sign In** (`/auth/login`): User submits email + password.
   - Server action calls `supabase.auth.signInWithPassword()`.
   - On success, middleware session cookie is set.
   - User is redirected to `/dashboard` (or the original protected route).

4. **OAuth (Google)**: User clicks "Continue with Google".
   - Client-side `signInWithOAuth()` redirects to Google.
   - Google redirects back to `/auth/callback?code=...`.
   - Same callback flow as email verification.

5. **Session Management**:
   - Supabase SSR cookies are set automatically.
   - Middleware refreshes session on every request.
   - AuthProvider listens for `onAuthStateChanged` for client-side reactivity.

---

## Session Lifecycle

| Event | Action | Location |
|-------|--------|----------|
| Sign In | Session cookie set | `middleware.ts` during `signInWithPassword` |
| OAuth Login | Code exchanged for session | `app/auth/callback/route.ts` |
| Page Load | Session refreshed | `middleware.ts` via `getUser()` |
| Token Expiry | Auto-refresh via middleware | `middleware.ts` |
| Sign Out | Session cookie cleared | Server action → `supabase.auth.signOut()` |
| Browser Close | SSR session persists (cookie) | Browser |
| Remember Me | Extended session lifetime | Supabase dashboard config |

---

## File Structure

```
lib/supabase/
  client.ts                          — Browser client (createBrowserClient)
  server.ts                          — Server client (createServerClient + cookies())
  admin.ts                           — Admin client (service_role key)
  auth/
    types/
      auth-types.ts                  — AuthState, AuthResult, AuthContextValue
    services/
      auth-service.ts                — signUp, signIn, signOut, OAuth, password reset
      session-service.ts             — getSession, refreshSession, onSessionChange
    providers/
      auth-provider.tsx              — React context provider with auth state
    hooks/
      use-auth.ts                    — Hook to consume AuthContext
      use-session.ts                 — Hook for raw session access
    middleware/
      route-guards.tsx               — ProtectedRoute, PublicRoute client components

app/
  auth/
    actions.ts                       — Server actions (signIn, signUp, signOut, reset, update)
    callback/route.ts                — OAuth / email verification callback handler
    login/page.tsx                   — Login page (server)
    login/login-form.tsx             — Login form (client)
    signup/page.tsx                  — Signup page (server)
    signup/signup-form.tsx           — Signup form (client)
    reset-password/page.tsx          — Reset password page (client)
    update-password/page.tsx         — Update password page (client)
    verify/page.tsx                  — Email verification prompt page

middleware.ts                        — Next.js edge middleware

supabase/migrations/
  20240101000000_auto_profiles.sql   — PostgreSQL trigger for auto-provisioning
```

---

## Security Notes

### Session Security
- **HTTP-only cookies**: Supabase SSR cookies are set with `httpOnly: true` and `secure: true` in production.
- **No localStorage tokens**: SSR mode avoids `localStorage`, preventing XSS token theft.
- **CSRF protection**: Next.js Server Actions include CSRF tokens automatically.
- **Redirect validation**: Callback route validates the `next` parameter via URL constructor against origin.

### Authentication Security
- **Generic error messages**: "Invalid email or password" — never reveals whether the email exists (prevents email enumeration).
- **Rate limiting**: Supabase Auth has built-in rate limiting (429 responses mapped to user-friendly messages).
- **Password requirements**: Minimum 6 characters enforced by Supabase.
- **Email verification**: Required before first login (configurable in Supabase dashboard).
- **OAuth state parameter**: Supabase handles PKCE flow automatically for OAuth.

### Service Role Key Protection
- The `SUPABASE_SERVICE_ROLE_KEY` is **never** exposed to the client.
- Only used in `lib/supabase/admin.ts` which is only importable from server-only contexts.
- Next.js ensures server-only env vars (without `NEXT_PUBLIC_` prefix) are never sent to the browser.

### Auto-Provisioning Security
- The PostgreSQL trigger `handle_new_user()` runs with `SECURITY DEFINER`.
- The `search_path` is explicitly set to `public` to prevent search-path injection.
- The trigger has minimal surface: creates profile + workspace + membership.

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## Best Practices

1. **Always use `createClient()` from `lib/supabase/server.ts`** in server components and server actions. This ensures SSR-compatible cookie management.
2. **Always use `createClient()` from `lib/supabase/client.ts`** in client components. Never import `server.ts` into client code.
3. **Never import `admin.ts`** into client components or server components rendered on the client. It should only be used in isolated server-side operations.
4. **Middleware runs on every request** that matches the `config.matcher`. Keep it efficient — it only does one `getUser()` call per request.
5. **Route protection is layered**: Middleware handles redirect at the edge; `ProtectedRoute` component handles client-side UX (loading spinner, redirect).
6. **AuthProvider is optional** for server-rendered pages but essential for client components that need reactive auth state (e.g., showing user avatar, conditional UI).
7. **The auto-profile trigger is the ONLY way** profiles/workspaces are created. Never create them client-side.
