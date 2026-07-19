-- ============================================================================
-- Enable Row Level Security — Atlas OS
-- ============================================================================
-- Supabase convention: RLS must be enabled per table.
-- After enabling, all access defaults to DENY until a policy grants it.
-- Order: user-private tables first, then workspace infrastructure, then content.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- User-private tables (no workspace_id; user_id = auth.uid() only)
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings       ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Workspace infrastructure tables
-- ---------------------------------------------------------------------------
ALTER TABLE public.workspaces         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members  ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Project-level infrastructure
-- ---------------------------------------------------------------------------
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Content tables (workspace-scoped, with user_id for ownership)
-- ---------------------------------------------------------------------------

-- Goals domain
ALTER TABLE public.goals            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.key_results      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_notes       ENABLE ROW LEVEL SECURITY;

-- Projects & Tasks domain
ALTER TABLE public.projects         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_comments    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_labels      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_label_assignments ENABLE ROW LEVEL SECURITY;

-- Rhythm domain
ALTER TABLE public.habits           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews          ENABLE ROW LEVEL SECURITY;

-- Knowledge & Notes domain
ALTER TABLE public.knowledge_notes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_note_links  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge             ENABLE ROW LEVEL SECURITY;

-- Skills domain
ALTER TABLE public.skills                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_roadmap_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.practice_sessions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_notes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_knowledge_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_task_links      ENABLE ROW LEVEL SECURITY;

-- Time domain
ALTER TABLE public.calendar_events    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_blocks       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.focus_sessions     ENABLE ROW LEVEL SECURITY;
