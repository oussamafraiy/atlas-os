CREATE TABLE public.goals (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    parent_goal_id  UUID REFERENCES public.goals(id) ON DELETE SET NULL,
    title           VARCHAR(200) NOT NULL,
    description     TEXT,
    status          goal_status NOT NULL DEFAULT 'draft',
    priority        goal_priority NOT NULL DEFAULT 'medium',
    visibility      goal_visibility NOT NULL DEFAULT 'private',
    timeframe       goal_timeframe NOT NULL DEFAULT 'monthly',
    target_date     DATE,
    start_date      DATE,
    completed_at    TIMESTAMPTZ,
    progress        SMALLINT NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    confidence      REAL NOT NULL DEFAULT 0 CHECK (confidence >= 0.0 AND confidence <= 1.0),
    sort_order      INT NOT NULL DEFAULT 0,
    tags            TEXT[] NOT NULL DEFAULT '{}',
    color           VARCHAR(7),
    version         INT NOT NULL DEFAULT 1,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,
    deleted_by      UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_goals_user ON public.goals(user_id, deleted_at);
CREATE INDEX idx_goals_parent ON public.goals(parent_goal_id);
CREATE INDEX idx_goals_status ON public.goals(status);
CREATE INDEX idx_goals_timeframe ON public.goals(timeframe);
CREATE INDEX idx_goals_tags ON public.goals USING GIN(tags);

COMMENT ON TABLE public.goals IS 'OKR goals with key results and milestones';
COMMENT ON COLUMN public.goals.version IS 'Optimistic concurrency lock';


CREATE TABLE public.key_results (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id         UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL,
    description     TEXT,
    current_value   REAL NOT NULL DEFAULT 0,
    start_value     REAL NOT NULL DEFAULT 0,
    target_value    REAL NOT NULL CHECK (target_value > 0),
    unit            VARCHAR(50) NOT NULL DEFAULT 'count',
    status          key_result_status NOT NULL DEFAULT 'not_started',
    sort_order      INT NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,
    deleted_by      UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_key_results_goal ON public.key_results(goal_id);

COMMENT ON TABLE public.key_results IS 'Measurable outcomes that define goal success';


CREATE TABLE public.milestones (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id         UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL,
    description     TEXT,
    due_date        DATE,
    status          milestone_status NOT NULL DEFAULT 'pending',
    achieved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_milestones_goal ON public.milestones(goal_id);

COMMENT ON TABLE public.milestones IS 'Key checkpoints along a goal timeline';


CREATE TABLE public.goal_notes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    goal_id         UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
    content         TEXT NOT NULL,
    type            VARCHAR(20) NOT NULL DEFAULT 'context',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_goal_notes_goal ON public.goal_notes(goal_id);

COMMENT ON TABLE public.goal_notes IS 'Reflections, updates, and resources attached to a goal';
COMMENT ON COLUMN public.goal_notes.type IS 'One of: reflection, update, context, resource';
