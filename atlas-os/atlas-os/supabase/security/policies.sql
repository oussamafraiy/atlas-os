-- ============================================================================
-- RLS Policies — Atlas OS
-- ============================================================================
-- Architecture: Multi-workspace with role-based access control.
-- Policies are ordered by table group. Each section includes policy rationale.
-- ============================================================================
-- Role hierarchy:  owner(0) > admin(1) > member(2) > viewer(3)
-- Project roles:   admin(0) > member(1)
-- Principle:       Default-Deny. Every access must match at least one policy.
-- ============================================================================

-- ============================================================================
-- SECTION 1 — User-Private Tables
-- These tables are NOT workspace-scoped. Only the owning user can access them.
-- ============================================================================

-- --------------------------------------------------------------------------
-- 1.1 profiles
-- --------------------------------------------------------------------------
-- Rationale: Profile is 1:1 with auth.users. Only the user themselves should
--            read/write their own profile. No other user, even within the same
--            workspace, should see or modify another user's profile.
-- Dependencies: auth.users(id), auth.uid()
-- Security risk: If compomised, an attacker could modify display_name/avatar.
--                No sensitive data beyond display info is stored here.
SELECT 'profiles' AS table_name, 'SELECT' AS operation, 'User can view own profile only' AS policy_name;
CREATE POLICY profiles_select_own ON public.profiles
    FOR SELECT
    USING (id = auth.uid());

SELECT 'profiles' AS table_name, 'INSERT' AS operation, 'User can create own profile only' AS policy_name;
CREATE POLICY profiles_insert_own ON public.profiles
    FOR INSERT
    WITH CHECK (id = auth.uid());

SELECT 'profiles' AS table_name, 'UPDATE' AS operation, 'User can update own profile only' AS policy_name;
CREATE POLICY profiles_update_own ON public.profiles
    FOR UPDATE
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

SELECT 'profiles' AS table_name, 'DELETE' AS operation, 'User can delete own profile only' AS policy_name;
CREATE POLICY profiles_delete_own ON public.profiles
    FOR DELETE
    USING (id = auth.uid());

-- --------------------------------------------------------------------------
-- 1.2 notifications
-- --------------------------------------------------------------------------
-- Rationale: Notifications are private to the recipient. No other user should
--            read or modify them. Soft-delete via UPDATE is not used here;
--            notifications are hard-deleted when dismissed.
-- Dependencies: auth.users(id), auth.uid()
-- Security risk: Exposing notifications could leak sensitive information about
--                workspace activity or user behavior.
SELECT 'notifications' AS table_name, 'SELECT' AS operation, 'User can view own notifications only' AS policy_name;
CREATE POLICY notifications_select_own ON public.notifications
    FOR SELECT
    USING (user_id = auth.uid());

SELECT 'notifications' AS table_name, 'INSERT' AS operation, 'System can create notifications for user' AS policy_name;
CREATE POLICY notifications_insert_system ON public.notifications
    FOR INSERT
    WITH CHECK (user_id = auth.uid());
-- Note: In production, INSERT may come from a server-side function.
--       If so, replace WITH CHECK with an SECURITY DEFINER function bypass.

SELECT 'notifications' AS table_name, 'UPDATE' AS operation, 'User can update own notifications (mark read)' AS policy_name;
CREATE POLICY notifications_update_own ON public.notifications
    FOR UPDATE
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

SELECT 'notifications' AS table_name, 'DELETE' AS operation, 'User can delete own notifications (dismiss)' AS policy_name;
CREATE POLICY notifications_delete_own ON public.notifications
    FOR DELETE
    USING (user_id = auth.uid());

-- --------------------------------------------------------------------------
-- 1.3 settings
-- --------------------------------------------------------------------------
-- Rationale: Settings are user-private or workspace-scoped. For workspace-
--            scoped settings, the user must be a workspace member. For user-
--            private settings (workspace_id IS NULL), only the user can access.
-- Dependencies: auth.users(id), auth.uid(), is_workspace_member()
-- Security risk: Workspace-level settings could affect all members if leaked.
SELECT 'settings' AS table_name, 'SELECT' AS operation, 'User can view own settings or workspace settings if member' AS policy_name;
CREATE POLICY settings_select_own ON public.settings
    FOR SELECT
    USING (
        (user_id = auth.uid() AND workspace_id IS NULL)
        OR
        (workspace_id IS NOT NULL AND is_workspace_member(workspace_id))
    );

SELECT 'settings' AS table_name, 'INSERT' AS operation, 'User can insert own settings' AS policy_name;
CREATE POLICY settings_insert_own ON public.settings
    FOR INSERT
    WITH CHECK (
        -- Personal settings
        (user_id = auth.uid() AND workspace_id IS NULL)
        OR
        -- Workspace settings: user must have admin+ role
        (workspace_id IS NOT NULL AND has_min_workspace_role(workspace_id, 'admin'))
    );

SELECT 'settings' AS table_name, 'UPDATE' AS operation, 'User can update own settings' AS policy_name;
CREATE POLICY settings_update_own ON public.settings
    FOR UPDATE
    USING (
        (user_id = auth.uid() AND workspace_id IS NULL)
        OR
        (workspace_id IS NOT NULL AND has_min_workspace_role(workspace_id, 'admin'))
    )
    WITH CHECK (
        (user_id = auth.uid() AND workspace_id IS NULL)
        OR
        (workspace_id IS NOT NULL AND has_min_workspace_role(workspace_id, 'admin'))
    );

SELECT 'settings' AS table_name, 'DELETE' AS operation, 'User can delete own settings' AS policy_name;
CREATE POLICY settings_delete_own ON public.settings
    FOR DELETE
    USING (
        (user_id = auth.uid() AND workspace_id IS NULL)
        OR
        (workspace_id IS NOT NULL AND has_min_workspace_role(workspace_id, 'admin'))
    );

-- ============================================================================
-- SECTION 2 — Workspace Infrastructure
-- ============================================================================

-- --------------------------------------------------------------------------
-- 2.1 workspaces
-- --------------------------------------------------------------------------
-- Rationale:
--   SELECT: Only workspace members can see the workspace.
--   INSERT: Any authenticated user can create a workspace.
--   UPDATE: Only the workspace owner can modify workspace details.
--   DELETE: Only the workspace owner can delete the workspace (soft-delete).
-- Dependencies: is_workspace_member(), is_workspace_owner(), auth.uid()
-- Security risk: Workspace metadata (name, description) is low-sensitivity.
--                DELETE policy is the most critical — only owner should delete.
SELECT 'workspaces' AS table_name, 'SELECT' AS operation, 'Members can view workspace' AS policy_name;
CREATE POLICY workspaces_select_members ON public.workspaces
    FOR SELECT
    USING (is_workspace_member(id));

SELECT 'workspaces' AS table_name, 'SELECT' AS operation, 'Non-members cannot view workspace' AS policy_name;
-- No additional policy needed — default-deny handles non-members.

SELECT 'workspaces' AS table_name, 'INSERT' AS operation, 'Any authenticated user can create workspace' AS policy_name;
CREATE POLICY workspaces_insert_authenticated ON public.workspaces
    FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);
-- Owner validation: the creator is made the sole OWNER automatically by the
-- AFTER INSERT trigger trg_workspaces_bootstrap_owner (triggers.sql), a
-- SECURITY DEFINER function. This guarantees every workspace has exactly one
-- owner and that owners cannot be fabricated via the workspace_members policies.

SELECT 'workspaces' AS table_name, 'UPDATE' AS operation, 'Only owner can update workspace' AS policy_name;
CREATE POLICY workspaces_update_owner ON public.workspaces
    FOR UPDATE
    USING (is_workspace_owner(id))
    WITH CHECK (is_workspace_owner(id));

SELECT 'workspaces' AS table_name, 'DELETE' AS operation, 'Only owner can delete workspace' AS policy_name;
CREATE POLICY workspaces_delete_owner ON public.workspaces
    FOR DELETE
    USING (is_workspace_owner(id));

-- --------------------------------------------------------------------------
-- 2.2 workspace_members
-- --------------------------------------------------------------------------
-- Rationale:
--   SELECT: Workspace members can see all members of that workspace.
--           Users can also see their own memberships across workspaces.
--   INSERT: Owners and admins can invite new members.
--   UPDATE: Owners/admins can change roles. Users can update own row (e.g. leave).
--   DELETE: Owners/admins can remove members. Users can remove themselves.
-- Dependencies: is_workspace_member(), has_min_workspace_role(), auth.uid()
-- Security risk: Workspace members is a sensitive table — role escalation via
--                UPDATE could grant unauthorized admin access. The WITH CHECK
--                on UPDATE must prevent role self-promotion.
SELECT 'workspace_members' AS table_name, 'SELECT' AS operation, 'Members can view workspace members; users can view own memberships' AS policy_name;
CREATE POLICY workspace_members_select ON public.workspace_members
    FOR SELECT
    USING (
        is_workspace_member(workspace_id)
        OR
        user_id = auth.uid()
    );

SELECT 'workspace_members' AS table_name, 'INSERT' AS operation, 'Admins can invite members (owner role forbidden)' AS policy_name;
CREATE POLICY workspace_members_insert_admin ON public.workspace_members
    FOR INSERT
    WITH CHECK (
        -- Defense-in-depth: never let a normal RLS path create an owner.
        -- Owner rows are created only by the SECURITY DEFINER bootstrap
        -- function (see triggers.sql), which bypasses RLS.
        role <> 'owner'::workspace_role
        AND has_min_workspace_role(workspace_id, 'admin')
    );
-- Note: The first member (owner) is inserted by the bootstrap trigger
--       (trg_workspaces_bootstrap_owner), a SECURITY DEFINER function, which
--       bypasses this policy. This policy requires an existing admin to invite
--       non-owner members.

SELECT 'workspace_members' AS table_name, 'UPDATE' AS operation, 'Admins can update other members; users can update own row' AS policy_name;
CREATE POLICY workspace_members_update ON public.workspace_members
    FOR UPDATE
    USING (
        has_min_workspace_role(workspace_id, 'admin')
        OR
        user_id = auth.uid()
    )
    WITH CHECK (
        -- Permission gate only. All role-integrity rules (no self role change,
        -- no granting owner, last-owner protection) are enforced by the
        -- BEFORE UPDATE trigger trg_workspace_members_role (triggers.sql).
        (has_min_workspace_role(workspace_id, 'admin') AND user_id <> auth.uid())
        OR
        user_id = auth.uid()
    );
-- NOTE: The previous CASE-based WITH CHECK was BROKEN — it returned true for
--       user_id = auth.uid(), allowing an admin to escalate themselves to
--       owner. Role mutation is now exclusively guarded in triggers.sql.

SELECT 'workspace_members' AS table_name, 'DELETE' AS operation, 'Admins can remove members; users can remove themselves' AS policy_name;
CREATE POLICY workspace_members_delete ON public.workspace_members
    FOR DELETE
    USING (
        has_min_workspace_role(workspace_id, 'admin')
        OR
        user_id = auth.uid()
    );
-- The last-owner removal / last-admin removal is blocked by the BEFORE DELETE
-- branch of trg_workspace_members_role (triggers.sql).

-- ============================================================================
-- SECTION 3 — Project Infrastructure
-- ============================================================================

-- --------------------------------------------------------------------------
-- 3.1 project_members
-- --------------------------------------------------------------------------
-- Rationale: Project-level roles allow finer-grained access within a workspace.
--            Project membership is a subset of workspace membership.
--   SELECT: Users in the workspace can see project members.
--   INSERT: Workspace admin or project admin can add members.
--   UPDATE: Similar to workspace_members.
--   DELETE: Similar to workspace_members.
-- Dependencies: is_workspace_member(), has_min_workspace_role(), has_min_project_role()
--                get_project_role()
-- Security risk: Project membership should not bypass workspace-level admin
--                restrictions. Always check workspace role first.
SELECT 'project_members' AS table_name, 'SELECT' AS operation, 'Workspace members can view project members' AS policy_name;
CREATE POLICY project_members_select ON public.project_members
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_members.project_id
            AND projects.deleted_at IS NULL
            AND is_workspace_member(projects.workspace_id)
        )
    );

SELECT 'project_members' AS table_name, 'INSERT' AS operation, 'Workspace admin or project admin can add members' AS policy_name;
CREATE POLICY project_members_insert ON public.project_members
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_members.project_id
            AND projects.deleted_at IS NULL
            AND (
                has_min_workspace_role(projects.workspace_id, 'admin')
                OR
                has_min_project_role(project_members.project_id, 'admin')
            )
        )
    );

SELECT 'project_members' AS table_name, 'UPDATE' AS operation, 'Workspace admin or project admin can update roles' AS policy_name;
CREATE POLICY project_members_update ON public.project_members
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_members.project_id
            AND projects.deleted_at IS NULL
            AND (
                has_min_workspace_role(projects.workspace_id, 'admin')
                OR
                (has_min_project_role(project_members.project_id, 'admin')
                 AND project_members.user_id <> auth.uid())
            )
        )
        OR
        project_members.user_id = auth.uid()  -- User can update own membership (leave)
    )
    WITH CHECK (
        project_members.user_id = auth.uid()  -- Only self-updates allowed
    );

SELECT 'project_members' AS table_name, 'DELETE' AS operation, 'Workspace admin or project admin can remove members; users can remove themselves' AS policy_name;
CREATE POLICY project_members_delete ON public.project_members
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_members.project_id
            AND projects.deleted_at IS NULL
            AND (
                has_min_workspace_role(projects.workspace_id, 'admin')
                OR
                has_min_project_role(project_members.project_id, 'admin')
            )
        )
        OR
        project_members.user_id = auth.uid()
    );

-- ============================================================================
-- SECTION 4 — Goals Domain
-- ============================================================================

-- --------------------------------------------------------------------------
-- 4.1 goals
-- --------------------------------------------------------------------------
-- Rationale:
--   SELECT: Any workspace member can view goals in workspace.
--   INSERT: Members can create goals (user_id must be self).
--   UPDATE: User can update own goals; admins can update any.
--   DELETE: Default-deny (soft-delete via UPDATE).
-- Dependencies: is_workspace_member(), has_min_workspace_role(), auth.uid()
-- Security risk: confidence and progress fields affect team OKR tracking.
--                Only admins should be able to modify others' goals.
SELECT 'goals' AS table_name, 'SELECT' AS operation, 'Workspace members can view goals' AS policy_name;
CREATE POLICY goals_select ON public.goals
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'goals' AS table_name, 'INSERT' AS operation, 'Members can create goals (self)' AS policy_name;
CREATE POLICY goals_insert ON public.goals
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'goals' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY goals_update ON public.goals
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- Soft-delete via UPDATE is covered by the UPDATE policy above.
-- Explicit DELETE is denied (default-deny).

-- --------------------------------------------------------------------------
-- 4.2 key_results
-- --------------------------------------------------------------------------
-- Rationale: Child of goals. Access is inherited from the parent goal.
--            No direct user_id — ownership is through the goal.
-- Dependencies: goals table for workspace_id and user_id inheritance.
-- Security risk: Same as goals — KR values represent measurable progress.
SELECT 'key_results' AS table_name, 'SELECT' AS operation, 'Workspace members can view key results via parent goal' AS policy_name;
CREATE POLICY key_results_select ON public.key_results
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = key_results.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
        )
    );

SELECT 'key_results' AS table_name, 'INSERT' AS operation, 'Members can create key results on own goals' AS policy_name;
CREATE POLICY key_results_insert ON public.key_results
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = key_results.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
            AND (
                goals.user_id = auth.uid()
                OR has_min_workspace_role(goals.workspace_id, 'admin')
            )
        )
    );

SELECT 'key_results' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY key_results_update ON public.key_results
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = key_results.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = key_results.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
            AND (
                goals.user_id = auth.uid()
                OR has_min_workspace_role(goals.workspace_id, 'admin')
            )
        )
    );

-- --------------------------------------------------------------------------
-- 4.3 milestones
-- --------------------------------------------------------------------------
-- Rationale: Identical pattern to key_results — child of goals.
-- Dependencies: goals table for workspace_id and user_id inheritance.
SELECT 'milestones' AS table_name, 'SELECT' AS operation, 'Workspace members can view milestones via parent goal' AS policy_name;
CREATE POLICY milestones_select ON public.milestones
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = milestones.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
        )
    );

SELECT 'milestones' AS table_name, 'INSERT' AS operation, 'Members can create milestones on own goals' AS policy_name;
CREATE POLICY milestones_insert ON public.milestones
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = milestones.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
            AND (
                goals.user_id = auth.uid()
                OR has_min_workspace_role(goals.workspace_id, 'admin')
            )
        )
    );

SELECT 'milestones' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY milestones_update ON public.milestones
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = milestones.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = milestones.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
            AND (
                goals.user_id = auth.uid()
                OR has_min_workspace_role(goals.workspace_id, 'admin')
            )
        )
    );

-- --------------------------------------------------------------------------
-- 4.4 goal_notes
-- --------------------------------------------------------------------------
-- Rationale: Append-only notes attached to a goal. Simpler policy because
--            goal_notes are not soft-deleted — they are immutable audit logs.
-- Dependencies: goals table.
SELECT 'goal_notes' AS table_name, 'SELECT' AS operation, 'Workspace members can view goal notes' AS policy_name;
CREATE POLICY goal_notes_select ON public.goal_notes
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = goal_notes.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
        )
    );

SELECT 'goal_notes' AS table_name, 'INSERT' AS operation, 'Members can add notes to own goals' AS policy_name;
CREATE POLICY goal_notes_insert ON public.goal_notes
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = goal_notes.goal_id
            AND goals.deleted_at IS NULL
            AND is_workspace_member(goals.workspace_id)
            AND (
                goals.user_id = auth.uid()
                OR has_min_workspace_role(goals.workspace_id, 'admin')
            )
        )
    );

-- goal_notes have no UPDATE or DELETE (append-only immutable log).

-- ============================================================================
-- SECTION 5 — Projects & Tasks Domain
-- ============================================================================

-- --------------------------------------------------------------------------
-- 5.1 projects
-- --------------------------------------------------------------------------
-- Rationale: Same pattern as goals. Workspace-scoped with user ownership.
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'projects' AS table_name, 'SELECT' AS operation, 'Workspace members can view projects' AS policy_name;
CREATE POLICY projects_select ON public.projects
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'projects' AS table_name, 'INSERT' AS operation, 'Members can create projects (self)' AS policy_name;
CREATE POLICY projects_insert ON public.projects
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'projects' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY projects_update ON public.projects
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 5.2 tasks
-- --------------------------------------------------------------------------
-- Rationale: Tasks are the most granular actionable entity. Same workspace-
--            scoped pattern with user ownership.
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'tasks' AS table_name, 'SELECT' AS operation, 'Workspace members can view tasks' AS policy_name;
CREATE POLICY tasks_select ON public.tasks
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'tasks' AS table_name, 'INSERT' AS operation, 'Members can create tasks (self)' AS policy_name;
CREATE POLICY tasks_insert ON public.tasks
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'tasks' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY tasks_update ON public.tasks
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 5.3 task_comments
-- --------------------------------------------------------------------------
-- Rationale: Comments are attached to tasks. Authors can edit own comments.
--            Workspace admins can moderate any comment.
-- Dependencies: tasks table for workspace_id inheritance.
SELECT 'task_comments' AS table_name, 'SELECT' AS operation, 'Workspace members can view comments on visible tasks' AS policy_name;
CREATE POLICY task_comments_select ON public.task_comments
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = task_comments.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
    );

SELECT 'task_comments' AS table_name, 'INSERT' AS operation, 'Members can comment (self)' AS policy_name;
CREATE POLICY task_comments_insert ON public.task_comments
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = task_comments.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
        AND user_id = auth.uid()
    );

SELECT 'task_comments' AS table_name, 'UPDATE' AS operation, 'Authors can edit own; admins can edit any' AS policy_name;
CREATE POLICY task_comments_update ON public.task_comments
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = task_comments.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = task_comments.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(
                (SELECT workspace_id FROM public.tasks WHERE id = task_comments.task_id),
                'admin'
            )
        )
    );

SELECT 'task_comments' AS table_name, 'DELETE' AS operation, 'Authors can delete own; admins can delete any' AS policy_name;
CREATE POLICY task_comments_delete ON public.task_comments
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = task_comments.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(
                (SELECT workspace_id FROM public.tasks WHERE id = task_comments.task_id),
                'admin'
            )
        )
    );

-- --------------------------------------------------------------------------
-- 5.4 task_labels
-- --------------------------------------------------------------------------
-- Rationale: Labels are workspace-scoped tag definitions. They act as a
--            controlled vocabulary for tasks within a workspace.
-- Dependencies: workspace_id, is_workspace_member(), has_min_workspace_role()
SELECT 'task_labels' AS table_name, 'SELECT' AS operation, 'Workspace members can view labels' AS policy_name;
CREATE POLICY task_labels_select ON public.task_labels
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'task_labels' AS table_name, 'INSERT' AS operation, 'Members can create labels' AS policy_name;
CREATE POLICY task_labels_insert ON public.task_labels
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
    );

SELECT 'task_labels' AS table_name, 'UPDATE' AS operation, 'Members can update labels' AS policy_name;
CREATE POLICY task_labels_update ON public.task_labels
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (is_workspace_member(workspace_id));

SELECT 'task_labels' AS table_name, 'DELETE' AS operation, 'Admins can delete labels' AS policy_name;
CREATE POLICY task_labels_delete ON public.task_labels
    FOR DELETE
    USING (has_min_workspace_role(workspace_id, 'admin'));
-- Rationale: Deleting a label affects all tasks it's assigned to.
--            Only admins should have this destructive power.

-- --------------------------------------------------------------------------
-- 5.5 task_label_assignments
-- --------------------------------------------------------------------------
-- Rationale: Join table between tasks and labels. Access is through the task.
-- Dependencies: tasks table (for workspace_id), task_labels table.
SELECT 'task_label_assignments' AS table_name, 'SELECT' AS operation, 'Workspace members can view label assignments' AS policy_name;
CREATE POLICY task_label_assignments_select ON public.task_label_assignments
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = task_label_assignments.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
    );

SELECT 'task_label_assignments' AS table_name, 'INSERT' AS operation, 'Members can assign labels to tasks' AS policy_name;
CREATE POLICY task_label_assignments_insert ON public.task_label_assignments
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = task_label_assignments.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
    );

-- Assignments are typically not updated — they are inserted and deleted.
SELECT 'task_label_assignments' AS table_name, 'DELETE' AS operation, 'Members can remove label assignments' AS policy_name;
CREATE POLICY task_label_assignments_delete ON public.task_label_assignments
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = task_label_assignments.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
    );

-- ============================================================================
-- SECTION 6 — Rhythm Domain
-- ============================================================================

-- --------------------------------------------------------------------------
-- 6.1 habits
-- --------------------------------------------------------------------------
-- Rationale: Habits are personal within a workspace. Only the creator can
--            manage them, but workspace members can view (team transparency).
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'habits' AS table_name, 'SELECT' AS operation, 'Workspace members can view habits' AS policy_name;
CREATE POLICY habits_select ON public.habits
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'habits' AS table_name, 'INSERT' AS operation, 'Members can create habits (self)' AS policy_name;
CREATE POLICY habits_insert ON public.habits
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'habits' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY habits_update ON public.habits
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 6.2 habit_logs
-- --------------------------------------------------------------------------
-- Rationale: Daily logs for habits. Access inherited from the parent habit.
-- Dependencies: habits table.
SELECT 'habit_logs' AS table_name, 'SELECT' AS operation, 'Workspace members can view habit logs via parent habit' AS policy_name;
CREATE POLICY habit_logs_select ON public.habit_logs
    FOR SELECT
    USING (
        user_id = auth.uid()
        OR
        EXISTS (
            SELECT 1 FROM public.habits
            WHERE habits.id = habit_logs.habit_id
            AND habits.deleted_at IS NULL
            AND is_workspace_member(habits.workspace_id)
        )
    );
-- Note: user_id = auth.uid() is a performance shortcut — the user's own
--       logs are directly accessible without a join to habits.

SELECT 'habit_logs' AS table_name, 'INSERT' AS operation, 'Members can log for themselves on own habits' AS policy_name;
CREATE POLICY habit_logs_insert ON public.habit_logs
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.habits
            WHERE habits.id = habit_logs.habit_id
            AND habits.deleted_at IS NULL
            AND is_workspace_member(habits.workspace_id)
            AND (
                habits.user_id = auth.uid()
                OR has_min_workspace_role(habits.workspace_id, 'admin')
            )
        )
        AND user_id = auth.uid()
    );

SELECT 'habit_logs' AS table_name, 'UPDATE' AS operation, 'Owners can update own habit logs; admins can update any' AS policy_name;
CREATE POLICY habit_logs_update ON public.habit_logs
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.habits
            WHERE habits.id = habit_logs.habit_id
            AND habits.deleted_at IS NULL
            AND is_workspace_member(habits.workspace_id)
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.habits
            WHERE habits.id = habit_logs.habit_id
            AND habits.deleted_at IS NULL
            AND is_workspace_member(habits.workspace_id)
        )
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(
                (SELECT workspace_id FROM public.habits WHERE id = habit_logs.habit_id),
                'admin'
            )
        )
    );

SELECT 'habit_logs' AS table_name, 'DELETE' AS operation, 'Owners can delete own habit logs; admins can delete any' AS policy_name;
CREATE POLICY habit_logs_delete ON public.habit_logs
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.habits
            WHERE habits.id = habit_logs.habit_id
            AND habits.deleted_at IS NULL
            AND is_workspace_member(habits.workspace_id)
        )
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(
                (SELECT workspace_id FROM public.habits WHERE id = habit_logs.habit_id),
                'admin'
            )
        )
    );

-- --------------------------------------------------------------------------
-- 6.3 journal_entries
-- --------------------------------------------------------------------------
-- Rationale: Journal entries are personal within a workspace. Only the author
--            can manage them, but members can view (team transparency).
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'journal_entries' AS table_name, 'SELECT' AS operation, 'Workspace members can view journal entries' AS policy_name;
CREATE POLICY journal_entries_select ON public.journal_entries
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'journal_entries' AS table_name, 'INSERT' AS operation, 'Members can create journal entries (self)' AS policy_name;
CREATE POLICY journal_entries_insert ON public.journal_entries
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'journal_entries' AS table_name, 'UPDATE' AS operation, 'Authors can update own; admins can update any' AS policy_name;
CREATE POLICY journal_entries_update ON public.journal_entries
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 6.4 reviews
-- --------------------------------------------------------------------------
-- Rationale: Periodic reviews follow the same pattern as journal entries.
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'reviews' AS table_name, 'SELECT' AS operation, 'Workspace members can view reviews' AS policy_name;
CREATE POLICY reviews_select ON public.reviews
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'reviews' AS table_name, 'INSERT' AS operation, 'Members can create reviews (self)' AS policy_name;
CREATE POLICY reviews_insert ON public.reviews
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'reviews' AS table_name, 'UPDATE' AS operation, 'Authors can update own; admins can update any' AS policy_name;
CREATE POLICY reviews_update ON public.reviews
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- ============================================================================
-- SECTION 7 — Knowledge & Notes Domain
-- ============================================================================

-- --------------------------------------------------------------------------
-- 7.1 knowledge_notes
-- --------------------------------------------------------------------------
-- Rationale: Long-form documentation within a workspace. Members can create;
--            authors can edit own; admins can moderate.
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'knowledge_notes' AS table_name, 'SELECT' AS operation, 'Workspace members can view knowledge notes' AS policy_name;
CREATE POLICY knowledge_notes_select ON public.knowledge_notes
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'knowledge_notes' AS table_name, 'INSERT' AS operation, 'Members can create knowledge notes (self)' AS policy_name;
CREATE POLICY knowledge_notes_insert ON public.knowledge_notes
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'knowledge_notes' AS table_name, 'UPDATE' AS operation, 'Authors can update own; admins can update any' AS policy_name;
CREATE POLICY knowledge_notes_update ON public.knowledge_notes
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 7.2 knowledge_note_links
-- --------------------------------------------------------------------------
-- Rationale: Polymorphic join table linking knowledge_notes to tasks, projects,
--            or goals. Access is inherited from the knowledge_note.
--            This is a design trade-off: we do NOT check the linked entity's
--            workspace at this level because the linked entity has its own RLS.
-- Dependencies: knowledge_notes table.
-- Security risk: A user might theoretically link to a task they cannot access.
--                However, the linked entity's own RLS will block any attempt
--                to read it. The link itself is low-sensitivity metadata.
SELECT 'knowledge_note_links' AS table_name, 'SELECT' AS operation, 'Workspace members can view links via parent knowledge note' AS policy_name;
CREATE POLICY knowledge_note_links_select ON public.knowledge_note_links
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.knowledge_notes
            WHERE knowledge_notes.id = knowledge_note_links.knowledge_note_id
            AND knowledge_notes.deleted_at IS NULL
            AND is_workspace_member(knowledge_notes.workspace_id)
        )
    );

SELECT 'knowledge_note_links' AS table_name, 'INSERT' AS operation, 'Members can add links to own knowledge notes' AS policy_name;
CREATE POLICY knowledge_note_links_insert ON public.knowledge_note_links
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.knowledge_notes
            WHERE knowledge_notes.id = knowledge_note_links.knowledge_note_id
            AND knowledge_notes.deleted_at IS NULL
            AND is_workspace_member(knowledge_notes.workspace_id)
            AND (
                knowledge_notes.user_id = auth.uid()
                OR has_min_workspace_role(knowledge_notes.workspace_id, 'admin')
            )
        )
    );

SELECT 'knowledge_note_links' AS table_name, 'DELETE' AS operation, 'Owners can delete links from own knowledge notes' AS policy_name;
CREATE POLICY knowledge_note_links_delete ON public.knowledge_note_links
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.knowledge_notes
            WHERE knowledge_notes.id = knowledge_note_links.knowledge_note_id
            AND knowledge_notes.deleted_at IS NULL
            AND is_workspace_member(knowledge_notes.workspace_id)
            AND (
                knowledge_notes.user_id = auth.uid()
                OR has_min_workspace_role(knowledge_notes.workspace_id, 'admin')
            )
        )
    );

-- --------------------------------------------------------------------------
-- 7.3 notes
-- --------------------------------------------------------------------------
-- Rationale: General-purpose notes (distinct from knowledge_notes). Simpler
--            structure — title + content + tags. Same workspace-scoped pattern.
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'notes' AS table_name, 'SELECT' AS operation, 'Workspace members can view notes' AS policy_name;
CREATE POLICY notes_select ON public.notes
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'notes' AS table_name, 'INSERT' AS operation, 'Members can create notes (self)' AS policy_name;
CREATE POLICY notes_insert ON public.notes
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'notes' AS table_name, 'UPDATE' AS operation, 'Authors can update own; admins can update any' AS policy_name;
CREATE POLICY notes_update ON public.notes
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 7.4 knowledge
-- --------------------------------------------------------------------------
-- Rationale: Learning resources (articles, courses, references) shared within
--            a workspace. Same workspace-scoped pattern.
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'knowledge' AS table_name, 'SELECT' AS operation, 'Workspace members can view knowledge resources' AS policy_name;
CREATE POLICY knowledge_select ON public.knowledge
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'knowledge' AS table_name, 'INSERT' AS operation, 'Members can create knowledge resources (self)' AS policy_name;
CREATE POLICY knowledge_insert ON public.knowledge
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'knowledge' AS table_name, 'UPDATE' AS operation, 'Authors can update own; admins can update any' AS policy_name;
CREATE POLICY knowledge_update ON public.knowledge
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- ============================================================================
-- SECTION 8 — Skills Domain
-- ============================================================================

-- --------------------------------------------------------------------------
-- 8.1 skills
-- --------------------------------------------------------------------------
-- Rationale: Skills are workspace-scoped. Members can create skills for
--            themselves; admins can manage any. Skills are visible to all
--            workspace members for team skill-gap analysis.
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'skills' AS table_name, 'SELECT' AS operation, 'Workspace members can view skills' AS policy_name;
CREATE POLICY skills_select ON public.skills
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'skills' AS table_name, 'INSERT' AS operation, 'Members can create skills (self)' AS policy_name;
CREATE POLICY skills_insert ON public.skills
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'skills' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY skills_update ON public.skills
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 8.2 skill_roadmap_items
-- --------------------------------------------------------------------------
-- Rationale: Ordered learning roadmap steps within a skill. Access inherited.
-- Dependencies: skills table for workspace_id.
SELECT 'skill_roadmap_items' AS table_name, 'SELECT' AS operation, 'Workspace members can view roadmap items' AS policy_name;
CREATE POLICY skill_roadmap_items_select ON public.skill_roadmap_items
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_roadmap_items.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
        )
    );

SELECT 'skill_roadmap_items' AS table_name, 'INSERT' AS operation, 'Owners can add items to own skills; admins can add to any' AS policy_name;
CREATE POLICY skill_roadmap_items_insert ON public.skill_roadmap_items
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_roadmap_items.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

SELECT 'skill_roadmap_items' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY skill_roadmap_items_update ON public.skill_roadmap_items
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_roadmap_items.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_roadmap_items.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

SELECT 'skill_roadmap_items' AS table_name, 'DELETE' AS operation, 'Owners can delete from own skills; admins can delete from any' AS policy_name;
CREATE POLICY skill_roadmap_items_delete ON public.skill_roadmap_items
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_roadmap_items.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

-- --------------------------------------------------------------------------
-- 8.3 practice_sessions
-- --------------------------------------------------------------------------
-- Rationale: Time-logged practice sessions for a skill. Access inherited.
-- Dependencies: skills table.
SELECT 'practice_sessions' AS table_name, 'SELECT' AS operation, 'Workspace members can view practice sessions' AS policy_name;
CREATE POLICY practice_sessions_select ON public.practice_sessions
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = practice_sessions.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
        )
    );

SELECT 'practice_sessions' AS table_name, 'INSERT' AS operation, 'Owners can add to own skills; admins can add to any' AS policy_name;
CREATE POLICY practice_sessions_insert ON public.practice_sessions
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = practice_sessions.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

-- practice_sessions are append-only logs; updates/deletes would defeat
-- the audit trail purpose. No UPDATE or DELETE policies.

-- --------------------------------------------------------------------------
-- 8.4 skill_notes
-- --------------------------------------------------------------------------
-- Rationale: Free-form notes attached to a skill. Access inherited.
SELECT 'skill_notes' AS table_name, 'SELECT' AS operation, 'Workspace members can view skill notes' AS policy_name;
CREATE POLICY skill_notes_select ON public.skill_notes
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_notes.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
        )
    );

SELECT 'skill_notes' AS table_name, 'INSERT' AS operation, 'Owners can add notes to own skills' AS policy_name;
CREATE POLICY skill_notes_insert ON public.skill_notes
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_notes.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

-- --------------------------------------------------------------------------
-- 8.5 skill_knowledge_links
-- --------------------------------------------------------------------------
-- Rationale: Join table between skills and knowledge_notes.
--            Access is granted if the user can access EITHER the skill
--            OR the knowledge_note. This prevents orphaned link visibility.
SELECT 'skill_knowledge_links' AS table_name, 'SELECT' AS operation, 'Members can view links if they can access either side' AS policy_name;
CREATE POLICY skill_knowledge_links_select ON public.skill_knowledge_links
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_knowledge_links.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
        )
        OR
        EXISTS (
            SELECT 1 FROM public.knowledge_notes
            WHERE knowledge_notes.id = skill_knowledge_links.knowledge_note_id
            AND knowledge_notes.deleted_at IS NULL
            AND is_workspace_member(knowledge_notes.workspace_id)
        )
    );

SELECT 'skill_knowledge_links' AS table_name, 'INSERT' AS operation, 'Owners can link from own skills' AS policy_name;
CREATE POLICY skill_knowledge_links_insert ON public.skill_knowledge_links
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_knowledge_links.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

SELECT 'skill_knowledge_links' AS table_name, 'DELETE' AS operation, 'Owners can unlink from own skills' AS policy_name;
CREATE POLICY skill_knowledge_links_delete ON public.skill_knowledge_links
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_knowledge_links.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

-- --------------------------------------------------------------------------
-- 8.6 skill_task_links
-- --------------------------------------------------------------------------
-- Rationale: Join table between skills and tasks. Access pattern mirrors
--            skill_knowledge_links.
SELECT 'skill_task_links' AS table_name, 'SELECT' AS operation, 'Members can view links if they can access either side' AS policy_name;
CREATE POLICY skill_task_links_select ON public.skill_task_links
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_task_links.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
        )
        OR
        EXISTS (
            SELECT 1 FROM public.tasks
            WHERE tasks.id = skill_task_links.task_id
            AND tasks.deleted_at IS NULL
            AND is_workspace_member(tasks.workspace_id)
        )
    );

SELECT 'skill_task_links' AS table_name, 'INSERT' AS operation, 'Owners can link from own skills' AS policy_name;
CREATE POLICY skill_task_links_insert ON public.skill_task_links
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_task_links.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

SELECT 'skill_task_links' AS table_name, 'DELETE' AS operation, 'Owners can unlink from own skills' AS policy_name;
CREATE POLICY skill_task_links_delete ON public.skill_task_links
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_task_links.skill_id
            AND skills.deleted_at IS NULL
            AND is_workspace_member(skills.workspace_id)
            AND (
                skills.user_id = auth.uid()
                OR has_min_workspace_role(skills.workspace_id, 'admin')
            )
        )
    );

-- ============================================================================
-- SECTION 9 — Time Domain
-- ============================================================================

-- --------------------------------------------------------------------------
-- 9.1 calendar_events
-- --------------------------------------------------------------------------
-- Rationale: Calendar events are workspace-scoped. Members can create events;
--            authors can edit own; admins can moderate.
-- Dependencies: is_workspace_member(), has_min_workspace_role()
SELECT 'calendar_events' AS table_name, 'SELECT' AS operation, 'Workspace members can view calendar events' AS policy_name;
CREATE POLICY calendar_events_select ON public.calendar_events
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'calendar_events' AS table_name, 'INSERT' AS operation, 'Members can create calendar events (self)' AS policy_name;
CREATE POLICY calendar_events_insert ON public.calendar_events
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'calendar_events' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY calendar_events_update ON public.calendar_events
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 9.2 focus_blocks
-- --------------------------------------------------------------------------
-- Rationale: Scheduled time blocks for focused work. Same pattern.
SELECT 'focus_blocks' AS table_name, 'SELECT' AS operation, 'Workspace members can view focus blocks' AS policy_name;
CREATE POLICY focus_blocks_select ON public.focus_blocks
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'focus_blocks' AS table_name, 'INSERT' AS operation, 'Members can create focus blocks (self)' AS policy_name;
CREATE POLICY focus_blocks_insert ON public.focus_blocks
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'focus_blocks' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY focus_blocks_update ON public.focus_blocks
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 9.3 availability_slots
-- --------------------------------------------------------------------------
-- Rationale: Weekly recurring availability. Same pattern.
SELECT 'availability_slots' AS table_name, 'SELECT' AS operation, 'Workspace members can view availability slots' AS policy_name;
CREATE POLICY availability_slots_select ON public.availability_slots
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'availability_slots' AS table_name, 'INSERT' AS operation, 'Members can create availability slots (self)' AS policy_name;
CREATE POLICY availability_slots_insert ON public.availability_slots
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'availability_slots' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY availability_slots_update ON public.availability_slots
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );

-- --------------------------------------------------------------------------
-- 9.4 focus_sessions
-- --------------------------------------------------------------------------
-- Rationale: Pomodoro-style timer sessions. Same pattern.
SELECT 'focus_sessions' AS table_name, 'SELECT' AS operation, 'Workspace members can view focus sessions' AS policy_name;
CREATE POLICY focus_sessions_select ON public.focus_sessions
    FOR SELECT
    USING (is_workspace_member(workspace_id));

SELECT 'focus_sessions' AS table_name, 'INSERT' AS operation, 'Members can create focus sessions (self)' AS policy_name;
CREATE POLICY focus_sessions_insert ON public.focus_sessions
    FOR INSERT
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND user_id = auth.uid()
    );

SELECT 'focus_sessions' AS table_name, 'UPDATE' AS operation, 'Owners can update own; admins can update any' AS policy_name;
CREATE POLICY focus_sessions_update ON public.focus_sessions
    FOR UPDATE
    USING (is_workspace_member(workspace_id))
    WITH CHECK (
        is_workspace_member(workspace_id)
        AND (
            user_id = auth.uid()
            OR has_min_workspace_role(workspace_id, 'admin')
        )
    );
