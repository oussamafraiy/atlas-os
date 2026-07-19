CREATE TABLE public.habits (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name                VARCHAR(200) NOT NULL,
    description         TEXT,
    frequency           habit_frequency NOT NULL DEFAULT 'daily',
    category            VARCHAR(100),
    tags                TEXT[] NOT NULL DEFAULT '{}',
    color               VARCHAR(7),
    target_count        INT NOT NULL DEFAULT 1 CHECK (target_count > 0),
    current_streak      INT NOT NULL DEFAULT 0,
    longest_streak      INT NOT NULL DEFAULT 0,
    total_completions   INT NOT NULL DEFAULT 0,
    sort_order          INT NOT NULL DEFAULT 0,
    is_archived         BOOLEAN NOT NULL DEFAULT false,
    version             INT NOT NULL DEFAULT 1,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ,
    deleted_by          UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_habits_user ON public.habits(user_id, deleted_at, is_archived);

COMMENT ON TABLE public.habits IS 'Recurring habits with streak tracking';


CREATE TABLE public.habit_logs (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id    UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    date        DATE NOT NULL,
    completed   BOOLEAN NOT NULL DEFAULT true,
    note        TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_habit_logs_habit_date ON public.habit_logs(habit_id, date);
CREATE INDEX idx_habit_logs_user_date ON public.habit_logs(user_id, date);

COMMENT ON TABLE public.habit_logs IS 'Daily completion logs for habits';


CREATE TABLE public.journal_entries (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title       VARCHAR(200),
    content     TEXT NOT NULL,
    mood        mood_level,
    tags        TEXT[] NOT NULL DEFAULT '{}',
    entry_date  DATE NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at  TIMESTAMPTZ,
    deleted_by  UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_journal_user_date ON public.journal_entries(user_id, entry_date DESC);
CREATE INDEX idx_journal_mood ON public.journal_entries(mood);
CREATE INDEX idx_journal_tags ON public.journal_entries USING GIN(tags);

COMMENT ON TABLE public.journal_entries IS 'Free-form journal entries with mood tracking';


CREATE TABLE public.reviews (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type            review_type NOT NULL,
    period_start    DATE NOT NULL,
    period_end      DATE NOT NULL,
    title           VARCHAR(200) NOT NULL,
    content         TEXT,
    wins            TEXT[] NOT NULL DEFAULT '{}',
    challenges      TEXT[] NOT NULL DEFAULT '{}',
    learnings       TEXT[] NOT NULL DEFAULT '{}',
    next_actions    TEXT[] NOT NULL DEFAULT '{}',
    mood            mood_level,
    productivity    SMALLINT CHECK (productivity >= 1 AND productivity <= 10),
    is_completed    BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,
    deleted_by      UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_reviews_user_type ON public.reviews(user_id, type);
CREATE INDEX idx_reviews_period ON public.reviews(period_start, period_end);

COMMENT ON TABLE public.reviews IS 'Periodic reviews — daily, weekly, monthly, quarterly';
