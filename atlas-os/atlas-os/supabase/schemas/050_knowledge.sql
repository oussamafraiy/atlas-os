CREATE TABLE public.knowledge_notes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title       VARCHAR(300) NOT NULL,
    content     TEXT NOT NULL DEFAULT '',
    category    knowledge_category NOT NULL DEFAULT 'documentation',
    status      knowledge_status NOT NULL DEFAULT 'draft',
    tags        TEXT[] NOT NULL DEFAULT '{}',
    version     INT NOT NULL DEFAULT 1,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at  TIMESTAMPTZ,
    deleted_by  UUID REFERENCES auth.users(id)
);

CREATE INDEX idx_knowledge_user_status ON public.knowledge_notes(user_id, status);
CREATE INDEX idx_knowledge_category ON public.knowledge_notes(category);
CREATE INDEX idx_knowledge_tags ON public.knowledge_notes USING GIN(tags);
CREATE INDEX idx_knowledge_search ON public.knowledge_notes USING GIN(to_tsvector('english', title || ' ' || content));

COMMENT ON TABLE public.knowledge_notes IS 'Long-form documentation, guides, snippets, and reference material';


CREATE TABLE public.knowledge_note_links (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    knowledge_note_id   UUID NOT NULL REFERENCES public.knowledge_notes(id) ON DELETE CASCADE,
    linked_entity_type  VARCHAR(20) NOT NULL,
    linked_entity_id    UUID NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_kn_link_note ON public.knowledge_note_links(knowledge_note_id);
CREATE INDEX idx_kn_link_entity ON public.knowledge_note_links(linked_entity_type, linked_entity_id);
CREATE UNIQUE INDEX idx_kn_link_unique ON public.knowledge_note_links(knowledge_note_id, linked_entity_type, linked_entity_id);

COMMENT ON TABLE public.knowledge_note_links IS 'Polymorphic join: links a knowledge note to a task, project, or goal';
COMMENT ON COLUMN public.knowledge_note_links.linked_entity_type IS 'One of: task, project, goal';
