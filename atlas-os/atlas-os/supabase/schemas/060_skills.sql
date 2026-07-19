CREATE TABLE public.skills (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    category    skill_category NOT NULL DEFAULT 'other',
    level       skill_level NOT NULL DEFAULT 'beginner',
    progress    SMALLINT NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    tags        TEXT[] NOT NULL DEFAULT '{}',
    version     INT NOT NULL DEFAULT 1,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at  TIMESTAMPTZ,
    deleted_by  UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_skills_user ON public.skills(user_id, deleted_at);
CREATE INDEX idx_skills_category ON public.skills(category);

COMMENT ON TABLE public.skills IS 'Skills with proficiency tracking';


CREATE TABLE public.skill_roadmap_items (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    skill_id    UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    title       VARCHAR(300) NOT NULL,
    description TEXT,
    completed   BOOLEAN NOT NULL DEFAULT false,
    sort_order  INT NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_roadmap_skill_order ON public.skill_roadmap_items(skill_id, sort_order);

COMMENT ON TABLE public.skill_roadmap_items IS 'Ordered learning roadmap steps within a skill';


CREATE TABLE public.practice_sessions (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    skill_id    UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    date        DATE NOT NULL,
    duration    INT NOT NULL CHECK (duration > 0),
    notes       TEXT NOT NULL DEFAULT '',
    type        VARCHAR(20) NOT NULL DEFAULT 'practice',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_practice_skill_date ON public.practice_sessions(skill_id, date DESC);

COMMENT ON TABLE public.practice_sessions IS 'Time-logged practice, study, or project work for a skill';
COMMENT ON COLUMN public.practice_sessions.type IS 'One of: practice, study, project, course';
COMMENT ON COLUMN public.practice_sessions.duration IS 'Duration in minutes';


CREATE TABLE public.skill_notes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    skill_id    UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    content     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_skill_notes_skill ON public.skill_notes(skill_id);

COMMENT ON TABLE public.skill_notes IS 'Free-form notes attached to a skill';


CREATE TABLE public.skill_knowledge_links (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    skill_id            UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    knowledge_note_id   UUID NOT NULL REFERENCES public.knowledge_notes(id) ON DELETE CASCADE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_sk_link_unique ON public.skill_knowledge_links(skill_id, knowledge_note_id);
CREATE INDEX idx_sk_link_knowledge ON public.skill_knowledge_links(knowledge_note_id);

COMMENT ON TABLE public.skill_knowledge_links IS 'Many-to-many: skills ↔ knowledge_notes';


CREATE TABLE public.skill_task_links (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    skill_id    UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
    task_id     UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_st_link_unique ON public.skill_task_links(skill_id, task_id);
CREATE INDEX idx_st_link_task ON public.skill_task_links(task_id);

COMMENT ON TABLE public.skill_task_links IS 'Many-to-many: skills ↔ tasks';
