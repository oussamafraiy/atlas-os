-- ============================================================================
-- Row Level Security Policies — Atlas OS
-- Every table uses user_id = auth.uid() for ownership isolation.
-- Child tables without direct user_id use subqueries against their parent.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. profiles
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_self ON public.profiles
    FOR ALL
    USING (id = auth.uid());

-- ---------------------------------------------------------------------------
-- 2. goals
-- ---------------------------------------------------------------------------
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY goals_owned ON public.goals
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 3. key_results
-- ---------------------------------------------------------------------------
ALTER TABLE public.key_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY key_results_owned ON public.key_results
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = key_results.goal_id
            AND goals.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 4. milestones
-- ---------------------------------------------------------------------------
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;

CREATE POLICY milestones_owned ON public.milestones
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = milestones.goal_id
            AND goals.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 5. goal_notes
-- ---------------------------------------------------------------------------
ALTER TABLE public.goal_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY goal_notes_owned ON public.goal_notes
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.goals
            WHERE goals.id = goal_notes.goal_id
            AND goals.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 6. projects
-- ---------------------------------------------------------------------------
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY projects_owned ON public.projects
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 7. tasks
-- ---------------------------------------------------------------------------
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY tasks_owned ON public.tasks
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 8. habits
-- ---------------------------------------------------------------------------
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;

CREATE POLICY habits_owned ON public.habits
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 9. habit_logs
-- ---------------------------------------------------------------------------
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY habit_logs_owned ON public.habit_logs
    FOR ALL
    USING (
        user_id = auth.uid()
        OR
        EXISTS (
            SELECT 1 FROM public.habits
            WHERE habits.id = habit_logs.habit_id
            AND habits.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 10. journal_entries
-- ---------------------------------------------------------------------------
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY journal_entries_owned ON public.journal_entries
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 11. reviews
-- ---------------------------------------------------------------------------
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY reviews_owned ON public.reviews
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 12. knowledge_notes
-- ---------------------------------------------------------------------------
ALTER TABLE public.knowledge_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY knowledge_notes_owned ON public.knowledge_notes
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 13. knowledge_note_links
-- ---------------------------------------------------------------------------
ALTER TABLE public.knowledge_note_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY knowledge_note_links_owned ON public.knowledge_note_links
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.knowledge_notes
            WHERE knowledge_notes.id = knowledge_note_links.knowledge_note_id
            AND knowledge_notes.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 14. skills
-- ---------------------------------------------------------------------------
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY skills_owned ON public.skills
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 15. skill_roadmap_items
-- ---------------------------------------------------------------------------
ALTER TABLE public.skill_roadmap_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY skill_roadmap_items_owned ON public.skill_roadmap_items
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_roadmap_items.skill_id
            AND skills.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 16. practice_sessions
-- ---------------------------------------------------------------------------
ALTER TABLE public.practice_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY practice_sessions_owned ON public.practice_sessions
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = practice_sessions.skill_id
            AND skills.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 17. skill_notes
-- ---------------------------------------------------------------------------
ALTER TABLE public.skill_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY skill_notes_owned ON public.skill_notes
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_notes.skill_id
            AND skills.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 18. skill_knowledge_links
-- ---------------------------------------------------------------------------
ALTER TABLE public.skill_knowledge_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY skill_knowledge_links_owned ON public.skill_knowledge_links
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_knowledge_links.skill_id
            AND skills.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 19. skill_task_links
-- ---------------------------------------------------------------------------
ALTER TABLE public.skill_task_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY skill_task_links_owned ON public.skill_task_links
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.skills
            WHERE skills.id = skill_task_links.skill_id
            AND skills.user_id = auth.uid()
        )
    );

-- ---------------------------------------------------------------------------
-- 20. calendar_events
-- ---------------------------------------------------------------------------
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY calendar_events_owned ON public.calendar_events
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 21. focus_blocks
-- ---------------------------------------------------------------------------
ALTER TABLE public.focus_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY focus_blocks_owned ON public.focus_blocks
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 22. availability_slots
-- ---------------------------------------------------------------------------
ALTER TABLE public.availability_slots ENABLE ROW LEVEL SECURITY;

CREATE POLICY availability_slots_owned ON public.availability_slots
    FOR ALL
    USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 23. focus_sessions
-- ---------------------------------------------------------------------------
ALTER TABLE public.focus_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY focus_sessions_owned ON public.focus_sessions
    FOR ALL
    USING (user_id = auth.uid());
