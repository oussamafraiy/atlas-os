CREATE TABLE public.calendar_events (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title       VARCHAR(200) NOT NULL,
    description TEXT,
    start_time  TIMESTAMPTZ NOT NULL,
    end_time    TIMESTAMPTZ NOT NULL,
    all_day     BOOLEAN NOT NULL DEFAULT false,
    color       VARCHAR(7),
    category    VARCHAR(100),
    tags        TEXT[] NOT NULL DEFAULT '{}',
    location    VARCHAR(500),
    url         VARCHAR(2000),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at  TIMESTAMPTZ,
    deleted_by  UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_events_user_range ON public.calendar_events(user_id, start_time, end_time);
CREATE INDEX idx_events_start ON public.calendar_events(start_time);
CREATE INDEX idx_events_category ON public.calendar_events(category);
CREATE INDEX idx_events_tags ON public.calendar_events USING GIN(tags);

COMMENT ON TABLE public.calendar_events IS 'Calendar events with time range and category';


CREATE TABLE public.focus_blocks (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title               VARCHAR(200) NOT NULL,
    description         TEXT,
    block_date          DATE NOT NULL,
    start_time          TIME NOT NULL,
    end_time            TIME NOT NULL,
    is_completed        BOOLEAN NOT NULL DEFAULT false,
    is_recurring        BOOLEAN NOT NULL DEFAULT false,
    recurring_pattern   VARCHAR(100),
    tags                TEXT[] NOT NULL DEFAULT '{}',
    color               VARCHAR(7),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at          TIMESTAMPTZ,
    deleted_by          UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_focus_blocks_user_date ON public.focus_blocks(user_id, block_date);

COMMENT ON TABLE public.focus_blocks IS 'Scheduled time blocks for focused work';


CREATE TABLE public.availability_slots (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    day_of_week day_of_week NOT NULL,
    start_time  TIME NOT NULL,
    end_time    TIME NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT true,
    label       VARCHAR(200),
    type        availability_type NOT NULL DEFAULT 'focus',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at  TIMESTAMPTZ,
    deleted_by  UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_avail_user_dow ON public.availability_slots(user_id, day_of_week);
CREATE UNIQUE INDEX idx_avail_unique_slot ON public.availability_slots(user_id, day_of_week, start_time);

COMMENT ON TABLE public.availability_slots IS 'Weekly recurring availability — no overlapping slots per user';


CREATE TABLE public.focus_sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL,
    planned_minutes INT NOT NULL CHECK (planned_minutes >= 1 AND planned_minutes <= 480),
    actual_seconds  INT NOT NULL DEFAULT 0,
    is_completed    BOOLEAN NOT NULL DEFAULT false,
    tags            TEXT[] NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at      TIMESTAMPTZ,
    deleted_by      UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_focus_sessions_user ON public.focus_sessions(user_id, created_at DESC);

COMMENT ON TABLE public.focus_sessions IS 'Pomodoro-style timer sessions with planned vs actual tracking';
