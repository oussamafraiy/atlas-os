-- ============================================================================
-- Helper Functions — Atlas OS RLS
-- ============================================================================
-- Prerequisites:
--   - Supabase Auth (auth.users, auth.uid())
--   - workspace_role ENUM: owner, admin, member, viewer
--   - tables: workspaces, workspace_members, projects, project_members
--   - All content tables have workspace_id + user_id
-- ============================================================================

-- --------------------------------------------------------------------------
-- 1. Role hierarchy weight
-- --------------------------------------------------------------------------
-- Lower weight = more privilege.
-- Used by has_min_workspace_role() for hierarchical comparisons.
CREATE OR REPLACE FUNCTION public.workspace_role_weight(role workspace_role)
RETURNS INT
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT CASE $1
    WHEN 'owner'::workspace_role  THEN 0
    WHEN 'admin'::workspace_role  THEN 1
    WHEN 'member'::workspace_role THEN 2
    WHEN 'viewer'::workspace_role THEN 3
  END;
$$;

COMMENT ON FUNCTION public.workspace_role_weight IS 'Lower weight = higher privilege. owner(0) > admin(1) > member(2) > viewer(3)';

-- --------------------------------------------------------------------------
-- 2. Project role hierarchy weight
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.project_role_weight(role project_role)
RETURNS INT
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT CASE $1
    WHEN 'admin'::project_role  THEN 0
    WHEN 'member'::project_role THEN 1
  END;
$$;

COMMENT ON FUNCTION public.project_role_weight IS 'Lower weight = higher privilege. admin(0) > member(1)';

-- --------------------------------------------------------------------------
-- 3. Get workspace IDs for current user
-- --------------------------------------------------------------------------
-- Returns all workspace IDs where the user is an active member.
-- Used by workspace-scoped SELECT policies.
-- Index-backed: workspace_members(user_id, deleted_at).
CREATE OR REPLACE FUNCTION public.get_user_workspace_ids()
RETURNS UUID[]
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT ARRAY(
    SELECT workspace_members.workspace_id
    FROM public.workspace_members
    WHERE workspace_members.user_id = auth.uid()
      AND workspace_members.deleted_at IS NULL
  );
$$;

COMMENT ON FUNCTION public.get_user_workspace_ids IS 'Returns all workspace IDs the current user belongs to. Used by SELECT policies.';

-- --------------------------------------------------------------------------
-- 4. Is user a workspace member? (any role)
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members
    WHERE workspace_members.workspace_id = $1
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.deleted_at IS NULL
  );
$$;

COMMENT ON FUNCTION public.is_workspace_member IS 'Returns TRUE if the current user is an active member of the given workspace (any role).';

-- --------------------------------------------------------------------------
-- 5. Get user's role in a workspace
-- --------------------------------------------------------------------------
-- Returns NULL if the user is not a member.
CREATE OR REPLACE FUNCTION public.get_workspace_role(ws_id UUID)
RETURNS workspace_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT workspace_members.role
  FROM public.workspace_members
  WHERE workspace_members.workspace_id = $1
    AND workspace_members.user_id = auth.uid()
    AND workspace_members.deleted_at IS NULL
  LIMIT 1;
$$;

COMMENT ON FUNCTION public.get_workspace_role IS 'Returns the current user''s role in the workspace, or NULL if not a member.';

-- --------------------------------------------------------------------------
-- 6. Has minimum workspace role? (hierarchical)
-- --------------------------------------------------------------------------
-- Returns TRUE if the user has at least 'required' privilege.
-- Example: has_min_workspace_role(ws_id, 'member') → TRUE for member/admin/owner.
CREATE OR REPLACE FUNCTION public.has_min_workspace_role(ws_id UUID, required workspace_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT public.workspace_role_weight(public.get_workspace_role($1))
         <=
         public.workspace_role_weight($2);
$$;

COMMENT ON FUNCTION public.has_min_workspace_role IS 'Returns TRUE if the user''s role weight is <= the required role weight (i.e. same or higher privilege).';

-- --------------------------------------------------------------------------
-- 7. Is user a project member?
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_project_member(proj_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.project_members
    WHERE project_members.project_id = $1
      AND project_members.user_id = auth.uid()
  );
$$;

COMMENT ON FUNCTION public.is_project_member IS 'Returns TRUE if the current user is a member of the given project.';

-- --------------------------------------------------------------------------
-- 8. Get user's role in a project
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_project_role(proj_id UUID)
RETURNS project_role
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT project_members.role
  FROM public.project_members
  WHERE project_members.project_id = $1
    AND project_members.user_id = auth.uid()
  LIMIT 1;
$$;

COMMENT ON FUNCTION public.get_project_role IS 'Returns the current user''s role in the project, or NULL if not a member.';

-- --------------------------------------------------------------------------
-- 9. Has minimum project role? (hierarchical)
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.has_min_project_role(proj_id UUID, required project_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT public.project_role_weight(public.get_project_role($1))
         <=
         public.project_role_weight($2);
$$;

COMMENT ON FUNCTION public.has_min_project_role IS 'Returns TRUE if the user has at least the required project role.';

-- --------------------------------------------------------------------------
-- 10. Reusable policy predicates (for cleaner policies.sql)
-- --------------------------------------------------------------------------

-- SELECT predicate: user can see content in workspaces they belong to
CREATE OR REPLACE FUNCTION public.predicate_can_select(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT public.is_workspace_member($1);
$$;

-- INSERT predicate: user can create content if they have at least 'member' role
CREATE OR REPLACE FUNCTION public.predicate_can_insert(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT public.has_min_workspace_role($1, 'member');
$$;

-- UPDATE predicate for own content: user owns the record AND is a workspace member
CREATE OR REPLACE FUNCTION public.predicate_can_update_own(ws_id UUID, owner_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT public.is_workspace_member($1)
    AND $2 = auth.uid();
$$;

-- UPDATE predicate for any content: user has admin role in the workspace
CREATE OR REPLACE FUNCTION public.predicate_can_update_any(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT public.has_min_workspace_role($1, 'admin');
$$;

-- DELETE soft-delete predicate: user can soft-delete own or admin can delete any
CREATE OR REPLACE FUNCTION public.predicate_can_soft_delete(ws_id UUID, owner_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT (public.is_workspace_member($1) AND $2 = auth.uid())
      OR public.has_min_workspace_role($1, 'admin');
$$;

-- --------------------------------------------------------------------------
-- 11. Verify workspace ownership (for workspace management policies)
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_workspace_owner(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members
    WHERE workspace_members.workspace_id = $1
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role = 'owner'::workspace_role
      AND workspace_members.deleted_at IS NULL
  );
$$;

COMMENT ON FUNCTION public.is_workspace_owner IS 'Returns TRUE only if the current user is the workspace owner.';

-- --------------------------------------------------------------------------
-- 12. Personal workspace helper (for auto-provisioning)
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_personal_workspace_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT workspace_members.workspace_id
  FROM public.workspace_members
  WHERE workspace_members.user_id = auth.uid()
    AND workspace_members.role = 'owner'::workspace_role
    AND workspace_members.deleted_at IS NULL
  ORDER BY workspace_members.joined_at ASC
  LIMIT 1;
$$;

COMMENT ON FUNCTION public.get_personal_workspace_id IS 'Returns the user''s personal (owner) workspace ID. Useful for default-scoping queries when no explicit workspace is selected.';
