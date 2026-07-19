# Atlas OS — Entity Relationship Diagram

```mermaid
erDiagram
    users {
        uuid id PK
        varchar email UK
        varchar display_name
        varchar password_hash
        varchar avatar_url
        varchar timezone
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    goals {
        uuid id PK
        uuid user_id FK
        uuid parent_goal_id FK
        varchar title
        text description
        enum status
        enum priority
        enum visibility
        enum timeframe
        date target_date
        date start_date
        timestamptz completed_at
        smallint progress
        real confidence
        int sort_order
        text[] tags
        varchar color
        int version
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    key_results {
        uuid id PK
        uuid goal_id FK
        varchar title
        text description
        real current_value
        real start_value
        real target_value
        varchar unit
        enum status
        int sort_order
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    milestones {
        uuid id PK
        uuid goal_id FK
        varchar title
        text description
        date due_date
        enum status
        timestamptz achieved_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    goal_notes {
        uuid id PK
        uuid goal_id FK
        text content
        varchar type
        timestamptz created_at
    }

    projects {
        uuid id PK
        uuid user_id FK
        uuid goal_id FK
        varchar title
        text description
        enum status
        enum priority
        date target_date
        date start_date
        timestamptz completed_at
        smallint progress
        real confidence
        int sort_order
        text[] tags
        varchar color
        int version
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    tasks {
        uuid id PK
        uuid user_id FK
        uuid project_id FK
        varchar title
        text description
        enum status
        enum priority
        date due_date
        timestamptz completed_at
        text[] tags
        int sort_order
        int version
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    habits {
        uuid id PK
        uuid user_id FK
        varchar name
        text description
        enum frequency
        varchar category
        text[] tags
        varchar color
        int target_count
        int current_streak
        int longest_streak
        int total_completions
        int sort_order
        boolean is_archived
        int version
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    habit_logs {
        uuid id PK
        uuid habit_id FK
        uuid user_id FK
        date date
        boolean completed
        text note
        timestamptz created_at
    }

    journal_entries {
        uuid id PK
        uuid user_id FK
        varchar title
        text content
        enum mood
        text[] tags
        date entry_date
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    reviews {
        uuid id PK
        uuid user_id FK
        enum type
        date period_start
        date period_end
        varchar title
        text content
        text[] wins
        text[] challenges
        text[] learnings
        text[] next_actions
        enum mood
        smallint productivity
        boolean is_completed
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    knowledge_notes {
        uuid id PK
        uuid user_id FK
        varchar title
        text content
        enum category
        enum status
        text[] tags
        int version
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    knowledge_note_links {
        uuid id PK
        uuid knowledge_note_id FK
        varchar linked_entity_type
        uuid linked_entity_id
    }

    skills {
        uuid id PK
        uuid user_id FK
        varchar name
        text description
        enum category
        enum level
        smallint progress
        text[] tags
        int version
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    skill_roadmap_items {
        uuid id PK
        uuid skill_id FK
        varchar title
        text description
        boolean completed
        int sort_order
        timestamptz created_at
        timestamptz updated_at
    }

    practice_sessions {
        uuid id PK
        uuid skill_id FK
        date date
        int duration
        text notes
        varchar type
        timestamptz created_at
    }

    skill_notes {
        uuid id PK
        uuid skill_id FK
        text content
        timestamptz created_at
    }

    skill_knowledge_links {
        uuid id PK
        uuid skill_id FK
        uuid knowledge_note_id FK
        timestamptz created_at
    }

    skill_task_links {
        uuid id PK
        uuid skill_id FK
        uuid task_id FK
        timestamptz created_at
    }

    calendar_events {
        uuid id PK
        uuid user_id FK
        varchar title
        text description
        timestamptz start_time
        timestamptz end_time
        boolean all_day
        varchar color
        varchar category
        text[] tags
        varchar location
        varchar url
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    focus_blocks {
        uuid id PK
        uuid user_id FK
        varchar title
        text description
        date block_date
        time start_time
        time end_time
        boolean is_completed
        boolean is_recurring
        varchar recurring_pattern
        text[] tags
        varchar color
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    availability_slots {
        uuid id PK
        uuid user_id FK
        enum day_of_week
        time start_time
        time end_time
        boolean is_available
        varchar label
        enum type
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    focus_sessions {
        uuid id PK
        uuid user_id FK
        varchar title
        int planned_minutes
        int actual_seconds
        boolean is_completed
        text[] tags
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
        uuid deleted_by FK
    }

    %% ===== RELATIONSHIPS =====
    users ||--o{ goals : ""
    goals ||--o{ key_results : ""
    goals ||--o{ milestones : ""
    goals ||--o{ goal_notes : ""
    goals ||--o{ projects : ""

    users ||--o{ projects : ""
    projects ||--o{ tasks : ""

    users ||--o{ tasks : ""

    users ||--o{ habits : ""
    habits ||--o{ habit_logs : ""

    users ||--o{ journal_entries : ""

    users ||--o{ reviews : ""

    users ||--o{ knowledge_notes : ""
    knowledge_notes ||--o{ knowledge_note_links : ""

    users ||--o{ skills : ""
    skills ||--o{ skill_roadmap_items : ""
    skills ||--o{ practice_sessions : ""
    skills ||--o{ skill_notes : ""
    skills ||--o{ skill_knowledge_links : ""
    skills ||--o{ skill_task_links : ""
    knowledge_notes ||--o{ skill_knowledge_links : ""
    tasks ||--o{ skill_task_links : ""

    users ||--o{ calendar_events : ""

    users ||--o{ focus_blocks : ""

    users ||--o{ availability_slots : ""

    users ||--o{ focus_sessions : ""
```

---

## Relationship Legend

| Notation | Meaning |
|----------|---------|
| `||--o{` | One-to-many (parent → children) |
| `||--||` | One-to-one |

## Table Count: **23 tables** + **15 enum types**
