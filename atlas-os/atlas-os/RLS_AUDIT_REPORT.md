# Atlas OS — RLS Policy Security Audit & Fixes

**Date:** 2026-07-18
**Scope:** Full audit of `supabase/security/policies.sql`, `helper_functions.sql`, and enforcement of privilege-escalation / owner-validation / admin-check correctness.
**Action taken:** Audited every policy; fixed privilege escalation, owner validation, and admin checks; added trigger-based guardrails. No application code changed.

---

## Audit results (all 35+ tables / ~120 policies)

| Area | Verdict | Notes |
|------|---------|-------|
| User-private tables (profiles, notifications, settings) | ✅ PASS | Correct `id/auth.uid()` + workspace-member checks. |
| Content tables (goals, projects, tasks, habits, knowledge, skills, time…) | ✅ PASS | Correct `is_workspace_member` + `user_id = auth.uid() OR admin` pattern. |
| Child tables (key_results, milestones, comments, logs, links…) | ✅ PASS | Correct `EXISTS (parent … is_workspace_member)` inheritance. |
| `workspaces` SELECT/UPDATE/DELETE | ✅ PASS | Owner-only UPDATE/DELETE via `is_workspace_owner`. |
| `workspaces` INSERT | ⚠️ FIXED | No guarantee creator became owner → now enforced by bootstrap trigger. |
| `workspace_members` SELECT | ✅ PASS | Members + own memberships. |
| `workspace_members` INSERT | ❌→✅ FIXED | Allowed inserting `role='owner'` → now blocked. |
| `workspace_members` UPDATE | ❌→✅ FIXED | **Privilege escalation**: admin could self-promote to owner → moved to trigger. |
| `workspace_members` DELETE | ⚠️→✅ FIXED | Last-owner removal possible → blocked by trigger. |
| Helper functions (`is_workspace_member`, `has_min_workspace_role`, `is_workspace_owner`, …) | ✅ PASS | `SECURITY DEFINER`, correct `auth.uid()` + `deleted_at` filters. |

---

## Vulnerabilities found & fixed

### V1 — Privilege escalation: admin → owner (CRITICAL)
`workspace_members_update` used a `WITH CHECK` `CASE` that returned `true` for `user_id = auth.uid()`. Because an admin's own row matches `USING (has_min_workspace_role(...,'admin') OR user_id = auth.uid())`, an admin editing **their own** row satisfied the `user_id = auth.uid()` branch and could set `role = 'owner'`. Net effect: **any workspace admin could make themselves owner.**

**Fix:** Removed the broken `CASE`. The policy is now a pure permission gate; all role-mutation rules moved to the `trg_workspace_members_role` trigger, which hard-blocks self role changes and owner grants.

### V2 — No owner validation on insert (HIGH)
`workspace_members_insert` only required `has_min_workspace_role(...,'admin')`. Any admin could `INSERT` a row with `role = 'owner'`, fabricating owners.

**Fix:** Added `WITH CHECK (role <> 'owner'::workspace_role AND ...)`. The only legitimate owner creation is the `bootstrap_workspace_owner()` SECURITY DEFINER trigger, which bypasses RLS.

### V3 — Last-owner removal (MEDIUM, was L2)
`workspace_members_delete` permitted deleting the sole remaining owner (orphaned workspace).

**Fix:** `trg_workspace_members_role` BEFORE DELETE branch raises if deleting the last `owner` row for the workspace.

### V4 — Owner bootstrap unenforced (MEDIUM)
`workspaces_insert` let any user create a workspace with no guarantee the creator became the sole owner.

**Fix:** Added `trg_workspaces_bootstrap_owner` (AFTER INSERT, SECURITY DEFINER) that inserts the authenticated creator as the single `owner` member. Gated by transaction-local `atlas.bootstrap` so the role guardrail permits exactly this one owner creation.

---

## New file

- **`supabase/security/triggers.sql`**
  - `enforce_workspace_member_role()` — BEFORE INSERT/UPDATE/DELETE on `workspace_members`:
    - Blocks `owner` inserts outside bootstrap.
    - Blocks owner grants on UPDATE.
    - Blocks self role changes (only another admin may change a role).
    - Blocks removal of the last owner.
  - `bootstrap_workspace_owner()` — AFTER INSERT on `workspaces`: makes the creator the sole owner.
  - Both `SECURITY DEFINER` with `search_path = public`; bootstrap gated by `set_config('atlas.bootstrap','true',true)`.

## Modified files

- **`supabase/security/policies.sql`**
  - `workspace_members_insert_admin`: added `role <> 'owner'::workspace_role`.
  - `workspace_members_update`: replaced broken `CASE` WITH CHECK with a permission-only gate + documentation.
  - `workspace_members_delete`: documented trigger-based last-owner guard.
  - `workspaces_insert_authenticated`: documented owner-bootstrap guarantee.

---

## Remaining (non-blocking) recommendations

1. Apply `triggers.sql` in the same migration transaction as `policies.sql` so guardrails are live before policies are relied upon.
2. Add DB-level tests: attempt admin self-promote to owner (expect fail), attempt last-owner delete (expect fail), verify bootstrap creates exactly one owner.
3. Consider a `workspace_members` soft-delete (`deleted_at`) consistency with other tables; current hard DELETE is fine but diverges from the soft-delete convention used elsewhere.
4. The `notifications_insert_system` policy still lets a user insert notifications for themselves (L3) — move to a SECURITY DEFINER function if notifications must be system-only.

---

## Verification

- `npm run build` → **exit 0** (no app/SQL regression; SQL is applied out-of-band to Supabase).
- Logic verified by manual tracing of each policy/trigger branch against the escalation scenarios.
- **Note:** No local Postgres was available to execute the DDL; the SQL uses standard PL/pgSQL and should be applied + tested against a staging Supabase project before production.
