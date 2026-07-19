-- ============================================================================
-- Triggers — Atlas OS RLS Integrity Guardrails
-- ============================================================================
-- These triggers enforce rules that row-level policies CANNOT express alone:
--   1. No privilege escalation: an admin cannot promote themselves (or anyone)
--      to OWNER through the workspace_members table.
--   2. No self role change: a member (including admins) cannot alter their own
--      role — only another admin may change a role.
--   3. Last-owner protection: the final OWNER of a workspace can never be
--      demoted or removed (prevents orphaned, ungovernable workspaces).
--   4. Owner bootstrap: the creator of a workspace is automatically inserted
--      as its sole OWNER via a SECURITY DEFINER function, so owner rows are
--      never fabricated through normal RLS paths.
--
-- Bootstrap is gated by a transaction-local setting `atlas.bootstrap = 'true'`
-- so the guardrails intentionally permit the one legitimate owner creation.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Guardrail: enforce workspace-member role integrity
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_workspace_member_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin boolean;
  v_bootstrap text;
BEGIN
  -- Read the transaction-local bootstrap flag (NULL when not set).
  v_bootstrap := current_setting('atlas.bootstrap', true);

  -- The bootstrap path is allowed to set/keep the OWNER role.
  IF v_bootstrap = 'true' THEN
    RETURN NEW;
  END IF;

  -- Block any attempt to create an OWNER row outside bootstrap.
  IF TG_OP = 'INSERT' AND NEW.role = 'owner'::workspace_role THEN
    RAISE EXCEPTION 'owner role may only be assigned during workspace bootstrap'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  -- On UPDATE, enforce role-mutation rules.
  IF TG_OP = 'UPDATE' AND NEW.role IS DISTINCT FROM OLD.role THEN
    -- No one may grant the OWNER role through this table.
    IF NEW.role = 'owner'::workspace_role THEN
      RAISE EXCEPTION 'cannot grant owner role'
        USING ERRCODE = 'insufficient_privilege';
    END IF;

    v_is_admin := public.has_min_workspace_role(OLD.workspace_id, 'admin');

    -- A user may never change their own role.
    IF OLD.user_id = auth.uid() THEN
      RAISE EXCEPTION 'cannot change your own role'
        USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- Only an admin (editing someone else) may change a role.
    IF NOT v_is_admin THEN
      RAISE EXCEPTION 'insufficient privileges to change role'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;

  -- On DELETE, protect the last OWNER of a workspace.
  IF TG_OP = 'DELETE' AND OLD.role = 'owner'::workspace_role THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.workspace_members wm
      WHERE wm.workspace_id = OLD.workspace_id
        AND wm.role = 'owner'::workspace_role
        AND wm.id <> OLD.id
        AND wm.deleted_at IS NULL
    ) THEN
      RAISE EXCEPTION 'cannot remove the last owner of a workspace'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_workspace_members_role ON public.workspace_members;
CREATE TRIGGER trg_workspace_members_role
  BEFORE INSERT OR UPDATE OR DELETE ON public.workspace_members
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_workspace_member_role();

-- ----------------------------------------------------------------------------
-- Bootstrap: make the workspace creator its sole OWNER
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.bootstrap_workspace_owner()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_creator uuid;
BEGIN
  v_creator := auth.uid();
  IF v_creator IS NULL THEN
    RAISE EXCEPTION 'workspace creation requires an authenticated user'
      USING ERRCODE = 'invalid_authorization_specification';
  END IF;

  -- Signal the guardrail trigger that this OWNER insert is legitimate.
  PERFORM set_config('atlas.bootstrap', 'true', true);

  INSERT INTO public.workspace_members (workspace_id, user_id, role, joined_at)
  VALUES (NEW.id, v_creator, 'owner'::workspace_role, now());

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_workspaces_bootstrap_owner ON public.workspaces;
CREATE TRIGGER trg_workspaces_bootstrap_owner
  AFTER INSERT ON public.workspaces
  FOR EACH ROW
  EXECUTE FUNCTION public.bootstrap_workspace_owner();

COMMENT ON FUNCTION public.enforce_workspace_member_role IS
  'Blocks privilege escalation (admin→owner), self role changes, owner grants, and last-owner removal on workspace_members.';
COMMENT ON FUNCTION public.bootstrap_workspace_owner IS
  'Automatically inserts the authenticated creator as the sole OWNER of a new workspace.';
