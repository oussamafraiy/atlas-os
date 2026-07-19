# Atlas OS — Database Blueprint

> **Phase 4 — Backend Foundation**
> Generated from frontend domain analysis.

---

## 1. Entities (deduplicated)

After analyzing all 11 frontend domains, the canonical entity set is:

| # | Entity | Source Domain | Notes |
|---|--------|---------------|-------|
| 1 | `User` | (missing from frontend) | **Must be created** — referenced by `userId` on every entity |
| 2 | `Goal` | goals | OKR model with KeyResults & Milestones |
| 3 | `KeyResult` | goals | Belongs to a Goal |
| 4 | `Milestone` | goals | Belongs to a Goal |
| 5 | `GoalNote` | goals | Attached to a Goal |
| 6 | `Project` | projects | Can belong to a Goal |
| 7 | `Task` | tasks | Can belong to a Project |
| 8 | `Habit` | rhythm/habits | With streak tracking |
| 9 | `HabitLog` | rhythm/habits | Daily completion logs |
| 10 | `JournalEntry` | rhythm/journal | With mood & tags |
| 11 | `Review` | rhythm/reviews, reviews | **Merge** — one canonical table |
| 12 | `KnowledgeNote` | knowledge | With status lifecycle |
| 13 | `KnowledgeNoteLink` | knowledge | Polymorphic links to Tasks/Projects/Goals |
| 14 | `Skill` | skills | With proficiency levels |
| 15 | `SkillRoadmapItem` | skills | Ordered steps within a Skill |
| 16 | `PracticeSession` | skills | Time-logged practice |
| 17 | `SkillNote` | skills | Free-form notes on a Skill |
| 18 | `CalendarEvent` | time/calendar, calendar | **Merge** — one canonical table |
| 19 | `FocusBlock` | time/focus-blocks | Scheduled time blocks |
| 20 | `AvailabilitySlot` | time/availability | Weekly recurring availability |
| 21 | `FocusSession` | focus | Pomodoro-style timer sessions |

---

## 2. Tables & Columns

### 2.1 `users`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK, DEFAULT `gen_random_uuid()` | |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL | |
| `display_name` | `VARCHAR(200)` | NOT NULL | |
| `password_hash` | `VARCHAR(255)` | NOT NULL | For auth |
| `avatar_url` | `VARCHAR(2000)` | NULL | |
| `timezone` | `VARCHAR(50)` | NOT NULL DEFAULT 'UTC' | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | Soft delete |

**Indexes:** `idx_users_email` on `email`, `idx_users_deleted_at` on `deleted_at`

---

### 2.2 `goals`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `parent_goal_id` | `UUID` | FK → goals.id, NULL | Self-referential hierarchy |
| `title` | `VARCHAR(200)` | NOT NULL | |
| `description` | `TEXT` | NULL | |
| `status` | `goal_status` | NOT NULL DEFAULT 'draft' | Enum: draft, active, paused, completed, archived |
| `priority` | `goal_priority` | NOT NULL DEFAULT 'medium' | Enum: low, medium, high, urgent |
| `visibility` | `goal_visibility` | NOT NULL DEFAULT 'private' | Enum: private, team, public |
| `timeframe` | `goal_timeframe` | NOT NULL DEFAULT 'monthly' | Enum: daily, weekly, monthly, quarterly, yearly, long_term |
| `target_date` | `DATE` | NULL | |
| `start_date` | `DATE` | NULL | |
| `completed_at` | `TIMESTAMPTZ` | NULL | |
| `progress` | `SMALLINT` | NOT NULL DEFAULT 0, CHECK (0–100) | |
| `confidence` | `REAL` | NOT NULL DEFAULT 0, CHECK (0.0–1.0) | |
| `sort_order` | `INT` | NOT NULL DEFAULT 0 | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | PostgreSQL array |
| `color` | `VARCHAR(7)` | NULL | Hex: `#RRGGBB` |
| `version` | `INT` | NOT NULL DEFAULT 1 | Optimistic locking |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:**
- `idx_goals_user` on `(user_id, deleted_at)`
- `idx_goals_parent` on `parent_goal_id`
- `idx_goals_status` on `status`
- `idx_goals_timeframe` on `timeframe`

---

### 2.3 `key_results`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `goal_id` | `UUID` | FK → goals.id, NOT NULL, ON DELETE CASCADE |
| `title` | `VARCHAR(200)` | NOT NULL |
| `description` | `TEXT` | NULL |
| `current_value` | `REAL` | NOT NULL DEFAULT 0 |
| `start_value` | `REAL` | NOT NULL DEFAULT 0 |
| `target_value` | `REAL` | NOT NULL, CHECK (target_value > 0) |
| `unit` | `VARCHAR(50)` | NOT NULL DEFAULT 'count' |
| `status` | `key_result_status` | NOT NULL DEFAULT 'not_started' |
| `sort_order` | `INT` | NOT NULL DEFAULT 0 |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |
| `deleted_at` | `TIMESTAMPTZ` | NULL |
| `deleted_by` | `UUID` | FK → users.id, NULL |

**Indexes:** `idx_key_results_goal` on `goal_id`

---

### 2.4 `milestones`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `goal_id` | `UUID` | FK → goals.id, NOT NULL, ON DELETE CASCADE |
| `title` | `VARCHAR(200)` | NOT NULL |
| `description` | `TEXT` | NULL |
| `due_date` | `DATE` | NULL |
| `status` | `milestone_status` | NOT NULL DEFAULT 'pending' |
| `achieved_at` | `TIMESTAMPTZ` | NULL |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |
| `deleted_at` | `TIMESTAMPTZ` | NULL |

**Indexes:** `idx_milestones_goal` on `goal_id`

---

### 2.5 `goal_notes`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `goal_id` | `UUID` | FK → goals.id, NOT NULL, ON DELETE CASCADE |
| `content` | `TEXT` | NOT NULL |
| `type` | `VARCHAR(20)` | NOT NULL DEFAULT 'context' — one of: reflection, update, context, resource |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |

**Indexes:** `idx_goal_notes_goal` on `goal_id`

---

### 2.6 `projects`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `goal_id` | `UUID` | FK → goals.id, NULL | Links to parent goal |
| `title` | `VARCHAR(200)` | NOT NULL | |
| `description` | `TEXT` | NULL | |
| `status` | `project_status` | NOT NULL DEFAULT 'planning' | Enum: planning, active, paused, completed, cancelled |
| `priority` | `project_priority` | NOT NULL DEFAULT 'medium' | Enum: low, medium, high, urgent |
| `target_date` | `DATE` | NULL | |
| `start_date` | `DATE` | NULL | |
| `completed_at` | `TIMESTAMPTZ` | NULL | |
| `progress` | `SMALLINT` | NOT NULL DEFAULT 0, CHECK (0–100) | |
| `confidence` | `REAL` | NOT NULL DEFAULT 0, CHECK (0.0–1.0) | |
| `sort_order` | `INT` | NOT NULL DEFAULT 0 | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `color` | `VARCHAR(7)` | NULL | |
| `version` | `INT` | NOT NULL DEFAULT 1 | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:** `idx_projects_user` on `(user_id, deleted_at)`, `idx_projects_goal` on `goal_id`

---

### 2.7 `tasks`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `project_id` | `UUID` | FK → projects.id, NULL | |
| `title` | `VARCHAR(200)` | NOT NULL | |
| `description` | `TEXT` | NULL | |
| `status` | `task_status` | NOT NULL DEFAULT 'todo' | Enum: todo, doing, done |
| `priority` | `task_priority` | NOT NULL DEFAULT 'medium' | Enum: low, medium, high |
| `due_date` | `DATE` | NULL | |
| `completed_at` | `TIMESTAMPTZ` | NULL | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `sort_order` | `INT` | NOT NULL DEFAULT 0 | |
| `version` | `INT` | NOT NULL DEFAULT 1 | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:**
- `idx_tasks_user` on `(user_id, deleted_at, status)`
- `idx_tasks_project` on `project_id`
- `idx_tasks_due_date` on `due_date`

---

### 2.8 `habits`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `name` | `VARCHAR(200)` | NOT NULL | |
| `description` | `TEXT` | NULL | |
| `frequency` | `habit_frequency` | NOT NULL DEFAULT 'daily' | Enum: daily, weekly, monthly |
| `category` | `VARCHAR(100)` | NULL | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `color` | `VARCHAR(7)` | NULL | |
| `target_count` | `INT` | NOT NULL DEFAULT 1, CHECK (target_count > 0) | |
| `current_streak` | `INT` | NOT NULL DEFAULT 0 | |
| `longest_streak` | `INT` | NOT NULL DEFAULT 0 | |
| `total_completions` | `INT` | NOT NULL DEFAULT 0 | |
| `sort_order` | `INT` | NOT NULL DEFAULT 0 | |
| `is_archived` | `BOOLEAN` | NOT NULL DEFAULT false | |
| `version` | `INT` | NOT NULL DEFAULT 1 | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:** `idx_habits_user` on `(user_id, deleted_at, is_archived)`

---

### 2.9 `habit_logs`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `habit_id` | `UUID` | FK → habits.id, NOT NULL, ON DELETE CASCADE | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `date` | `DATE` | NOT NULL | |
| `completed` | `BOOLEAN` | NOT NULL DEFAULT true | |
| `note` | `TEXT` | NULL | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |

**Indexes:**
- `idx_habit_logs_habit_date` on `(habit_id, date)` UNIQUE
- `idx_habit_logs_user_date` on `(user_id, date)`

---

### 2.10 `journal_entries`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `title` | `VARCHAR(200)` | NULL | |
| `content` | `TEXT` | NOT NULL | |
| `mood` | `mood_level` | NULL | Enum: great, good, neutral, bad, terrible |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `entry_date` | `DATE` | NOT NULL | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:**
- `idx_journal_user_date` on `(user_id, entry_date DESC)`
- `idx_journal_mood` on `mood`

---

### 2.11 `reviews`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `type` | `review_type` | NOT NULL | Enum: daily, weekly, monthly, quarterly |
| `period_start` | `DATE` | NOT NULL | |
| `period_end` | `DATE` | NOT NULL | |
| `title` | `VARCHAR(200)` | NOT NULL | |
| `content` | `TEXT` | NULL | |
| `wins` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `challenges` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `learnings` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `next_actions` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `mood` | `mood_level` | NULL | |
| `productivity` | `SMALLINT` | NULL, CHECK (1–10) | |
| `is_completed` | `BOOLEAN` | NOT NULL DEFAULT false | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:**
- `idx_reviews_user_type` on `(user_id, type)`
- `idx_reviews_period` on `(period_start, period_end)`

---

### 2.12 `knowledge_notes`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `title` | `VARCHAR(300)` | NOT NULL | |
| `content` | `TEXT` | NOT NULL DEFAULT '' | Markdown |
| `category` | `knowledge_category` | NOT NULL DEFAULT 'documentation' | Enum: article, documentation, guide, reference, snippet, template |
| `status` | `knowledge_status` | NOT NULL DEFAULT 'draft' | Enum: draft, published, archived |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `version` | `INT` | NOT NULL DEFAULT 1 | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:** `idx_knowledge_user_status` on `(user_id, status)`, `idx_knowledge_category` on `category`, `idx_knowledge_tags` GIN on `tags`

---

### 2.13 `knowledge_note_links`

Polymorphic join table linking KnowledgeNote to Tasks, Projects, or Goals.

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `knowledge_note_id` | `UUID` | FK → knowledge_notes.id, NOT NULL, ON DELETE CASCADE |
| `linked_entity_type` | `VARCHAR(20)` | NOT NULL — one of: 'task', 'project', 'goal' |
| `linked_entity_id` | `UUID` | NOT NULL |

**Indexes:**
- `idx_kn_link_note` on `knowledge_note_id`
- `idx_kn_link_entity` on `(linked_entity_type, linked_entity_id)`
- UNIQUE on `(knowledge_note_id, linked_entity_type, linked_entity_id)`

---

### 2.14 `skills`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `name` | `VARCHAR(200)` | NOT NULL | |
| `description` | `TEXT` | NULL | |
| `category` | `skill_category` | NOT NULL DEFAULT 'other' | Enum: frontend, backend, devops, design, data, mobile, ai, other |
| `level` | `skill_level` | NOT NULL DEFAULT 'beginner' | Enum: beginner, intermediate, advanced, expert, master |
| `progress` | `SMALLINT` | NOT NULL DEFAULT 0, CHECK (0–100) | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `version` | `INT` | NOT NULL DEFAULT 1 | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:** `idx_skills_user` on `(user_id, deleted_at)`, `idx_skills_category` on `category`

---

### 2.15 `skill_roadmap_items`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `skill_id` | `UUID` | FK → skills.id, NOT NULL, ON DELETE CASCADE |
| `title` | `VARCHAR(300)` | NOT NULL |
| `description` | `TEXT` | NULL |
| `completed` | `BOOLEAN` | NOT NULL DEFAULT false |
| `sort_order` | `INT` | NOT NULL DEFAULT 0 |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |

**Indexes:** `idx_roadmap_skill_order` on `(skill_id, sort_order)`

---

### 2.16 `practice_sessions`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `skill_id` | `UUID` | FK → skills.id, NOT NULL, ON DELETE CASCADE |
| `date` | `DATE` | NOT NULL |
| `duration` | `INT` | NOT NULL, CHECK (duration > 0) — in minutes |
| `notes` | `TEXT` | NOT NULL DEFAULT '' |
| `type` | `VARCHAR(20)` | NOT NULL DEFAULT 'practice' — one of: practice, study, project, course |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |

**Indexes:** `idx_practice_skill_date` on `(skill_id, date DESC)`

---

### 2.17 `skill_notes`

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `skill_id` | `UUID` | FK → skills.id, NOT NULL, ON DELETE CASCADE |
| `content` | `TEXT` | NOT NULL |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |

**Indexes:** `idx_skill_notes_skill` on `skill_id`

---

### 2.18 `skill_knowledge_links`

Join table linking Skill ↔ KnowledgeNote.

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `skill_id` | `UUID` | FK → skills.id, NOT NULL, ON DELETE CASCADE |
| `knowledge_note_id` | `UUID` | FK → knowledge_notes.id, NOT NULL, ON DELETE CASCADE |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |

**Indexes:** UNIQUE on `(skill_id, knowledge_note_id)`, `idx_sk_link_knowledge` on `knowledge_note_id`

---

### 2.19 `skill_task_links`

Join table linking Skill ↔ Task.

| Column | Type | Constraints |
|--------|------|-------------|
| `id` | `UUID` | PK |
| `skill_id` | `UUID` | FK → skills.id, NOT NULL, ON DELETE CASCADE |
| `task_id` | `UUID` | FK → tasks.id, NOT NULL, ON DELETE CASCADE |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() |

**Indexes:** UNIQUE on `(skill_id, task_id)`, `idx_st_link_task` on `task_id`

---

### 2.20 `calendar_events`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `title` | `VARCHAR(200)` | NOT NULL | |
| `description` | `TEXT` | NULL | |
| `start_time` | `TIMESTAMPTZ` | NOT NULL | |
| `end_time` | `TIMESTAMPTZ` | NOT NULL | |
| `all_day` | `BOOLEAN` | NOT NULL DEFAULT false | |
| `color` | `VARCHAR(7)` | NULL | |
| `category` | `VARCHAR(100)` | NULL | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `location` | `VARCHAR(500)` | NULL | |
| `url` | `VARCHAR(2000)` | NULL | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:**
- `idx_events_user_range` on `(user_id, start_time, end_time)`
- `idx_events_start` on `start_time`
- `idx_events_category` on `category`

---

### 2.21 `focus_blocks`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `title` | `VARCHAR(200)` | NOT NULL | |
| `description` | `TEXT` | NULL | |
| `block_date` | `DATE` | NOT NULL | |
| `start_time` | `TIME` | NOT NULL | |
| `end_time` | `TIME` | NOT NULL | |
| `is_completed` | `BOOLEAN` | NOT NULL DEFAULT false | |
| `is_recurring` | `BOOLEAN` | NOT NULL DEFAULT false | |
| `recurring_pattern` | `VARCHAR(100)` | NULL | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `color` | `VARCHAR(7)` | NULL | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:** `idx_focus_blocks_user_date` on `(user_id, block_date)`

---

### 2.22 `availability_slots`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `day_of_week` | `day_of_week` | NOT NULL | Enum: monday–sunday |
| `start_time` | `TIME` | NOT NULL | |
| `end_time` | `TIME` | NOT NULL | |
| `is_available` | `BOOLEAN` | NOT NULL DEFAULT true | |
| `label` | `VARCHAR(200)` | NULL | |
| `type` | `availability_type` | NOT NULL DEFAULT 'focus' | Enum: focus, meeting, break, personal, other |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:**
- `idx_avail_user_dow` on `(user_id, day_of_week)`
- UNIQUE on `(user_id, day_of_week, start_time)` — no overlapping slots

---

### 2.23 `focus_sessions`

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | `UUID` | PK | |
| `user_id` | `UUID` | FK → users.id, NOT NULL | |
| `title` | `VARCHAR(200)` | NOT NULL | |
| `planned_minutes` | `INT` | NOT NULL, CHECK (1–480) | |
| `actual_seconds` | `INT` | NOT NULL DEFAULT 0 | |
| `is_completed` | `BOOLEAN` | NOT NULL DEFAULT false | |
| `tags` | `TEXT[]` | NOT NULL DEFAULT '{}' | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL DEFAULT NOW() | |
| `deleted_at` | `TIMESTAMPTZ` | NULL | |
| `deleted_by` | `UUID` | FK → users.id, NULL | |

**Indexes:** `idx_focus_sessions_user` on `(user_id, created_at DESC)`

---

## 3. Enums (PostgreSQL `CREATE TYPE`)

```sql
CREATE TYPE goal_status AS ENUM ('draft', 'active', 'paused', 'completed', 'archived');
CREATE TYPE goal_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE goal_visibility AS ENUM ('private', 'team', 'public');
CREATE TYPE goal_timeframe AS ENUM ('daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'long_term');
CREATE TYPE key_result_status AS ENUM ('not_started', 'in_progress', 'at_risk', 'on_track', 'completed');
CREATE TYPE milestone_status AS ENUM ('pending', 'in_progress', 'achieved', 'missed');
CREATE TYPE project_status AS ENUM ('planning', 'active', 'paused', 'completed', 'cancelled');
CREATE TYPE project_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE task_status AS ENUM ('todo', 'doing', 'done');
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE habit_frequency AS ENUM ('daily', 'weekly', 'monthly');
CREATE TYPE mood_level AS ENUM ('great', 'good', 'neutral', 'bad', 'terrible');
CREATE TYPE review_type AS ENUM ('daily', 'weekly', 'monthly', 'quarterly');
CREATE TYPE knowledge_category AS ENUM ('article', 'documentation', 'guide', 'reference', 'snippet', 'template');
CREATE TYPE knowledge_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE skill_category AS ENUM ('frontend', 'backend', 'devops', 'design', 'data', 'mobile', 'ai', 'other');
CREATE TYPE skill_level AS ENUM ('beginner', 'intermediate', 'advanced', 'expert', 'master');
CREATE TYPE day_of_week AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
CREATE TYPE availability_type AS ENUM ('focus', 'meeting', 'break', 'personal', 'other');
```

---

## 4. Entity Relationship Summary

```
users
 ├── goals (user_id)
 │    ├── key_results (goal_id)
 │    ├── milestones (goal_id)
 │    └── goal_notes (goal_id)
 ├── projects (user_id, goal_id)
 │    └── tasks (user_id, project_id)
 ├── habits (user_id)
 │    └── habit_logs (habit_id)
 ├── journal_entries (user_id)
 ├── reviews (user_id)
 ├── knowledge_notes (user_id)
 │    └── knowledge_note_links (knowledge_note_id → task|project|goal)
 ├── skills (user_id)
 │    ├── skill_roadmap_items (skill_id)
 │    ├── practice_sessions (skill_id)
 │    ├── skill_notes (skill_id)
 │    ├── skill_knowledge_links (skill_id → knowledge_note_id)
 │    └── skill_task_links (skill_id → task_id)
 ├── calendar_events (user_id)
 ├── focus_blocks (user_id)
 ├── availability_slots (user_id)
 └── focus_sessions (user_id)
```

---

## 5. Missing Data & Issues

### 5.1 Missing entities
- **`users`** — no user entity exists in the frontend. Every domain references `userId: string`. Must be created as the root table.

### 5.2 Data inconsistency issues

| Issue | Details |
|-------|---------|
| **Duplicate `reviews` domain** | `domains/reviews/` is identical to `domains/rhythm/rhythm.types.ts`'s `Review`. These must merge into one table. |
| **Duplicate `calendar` domain** | `domains/calendar/` is a subset of `domains/time/time.types.ts`'s `CalendarEvent`. These must merge into one table. |
| **Duplicate `skill`/`knowledge` in `learn` domain** | `domains/learn/` contains `KnowledgeItem` and `Skill` types that overlap with `domains/knowledge/` and `domains/skills/`. These represent an older architecture. For the database, use the canonical `knowledge_notes` and `skills` tables. |
| **Array fields as JSON/JSONB** | `tags`, `wins`, `challenges`, `learnings`, `next_actions`, `linkedTaskIds` etc. are stored as string arrays in the frontend. Use PostgreSQL `TEXT[]` for proper array support + GIN indexing. |
| **Linked IDs as arrays** | `KnowledgeNote.linkedTaskIds: string[]`, `Skill.linkedKnowledgeIds: string[]`, `Skill.linkedTaskIds: string[]` — these should be normalized into join tables: `knowledge_note_links`, `skill_knowledge_links`, `skill_task_links`. |
| **Missing `calendar_stats`** | Not a table — computed from `calendar_events`. Fine as read model. |
| **Missing `focus_session_stats`** | Same — computed from `focus_sessions`. Fine as read model. |
| **No auth/session model** | No refresh tokens, no session table. Must be added for backend. |

### 5.3 Suggested improvements

1. **Normalize all array-of-IDs into join tables** for referential integrity and queryability.
2. **Add a `sessions` table** for JWT refresh token management.
3. **Add `updated_by` columns** for audit trails on all soft-deletable entities.
4. **Use `TIMESTAMPTZ`** (timestamp with time zone) for all timestamps to handle multi-timezone users.
5. **Add a `search_config` computed column** or use PostgreSQL `tsvector` full-text search on `title` + `description` columns for entities that support search (goals, projects, tasks, knowledge_notes).
6. **Add `event_series` table** for recurring calendar events (instead of `is_recurring` + `recurring_pattern` on focus_blocks).
7. **Add `version` for optimistic concurrency** on all user-modifiable entities.
