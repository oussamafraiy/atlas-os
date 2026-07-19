# Atlas OS — Service Layer Architecture

## Architecture

The service layer follows Clean Architecture with the Repository Pattern:

```
┌─────────────────────────────────────────────┐
│               React Components              │
│         (useGoals, useProjects, etc.)        │
├─────────────────────────────────────────────┤
│                React Hooks                   │
│     (lib/services/hooks/use-*.ts)            │
├─────────────────────────────────────────────┤
│              Service Layer                   │
│  (lib/services/*.service.ts)                 │
│  Business logic + Zod validation             │
├─────────────────────────────────────────────┤
│              Repository Layer                │
│  (lib/services/repositories/*.repository.ts) │
│  Data access via Supabase                    │
├─────────────────────────────────────────────┤
│           Supabase + PostgreSQL              │
└─────────────────────────────────────────────┘
```

## Folder Structure

```
lib/services/
  types.ts                          — ServiceResult, PaginatedResult, QueryParams, FilterParam
  error-handler.ts                  — PostgrestError mapper, success/failure factories
  base.repository.ts                — Generic CRUD base (getById, getAll, create, update, softDelete, etc.)
  services-utils.ts                 — getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter

  repositories/
    goals.repository.ts             — GoalRow, KeyResultRow, MilestoneRow, GoalNoteRow
    projects.repository.ts          — ProjectRow
    tasks.repository.ts             — TaskRow
    habits.repository.ts            — HabitRow, HabitLogRow
    journal.repository.ts           — JournalEntryRow
    reviews.repository.ts           — ReviewRow
    notes.repository.ts             — NoteRow
    knowledge.repository.ts         — KnowledgeRow
    skills.repository.ts            — SkillRow, SkillRoadmapItemRow, PracticeSessionRow, SkillNoteRow
    calendar.repository.ts          — CalendarEventRow
    focus-sessions.repository.ts    — FocusSessionRow, FocusBlockRow, AvailabilitySlotRow
    notifications.repository.ts     — NotificationRow
    settings.repository.ts          — SettingRow

  validators/
    goals.ts                        — Zod schemas for goals, keyResults, milestones, goalNotes
    projects.ts                     — Zod schemas for projects
    tasks.ts                        — Zod schemas for tasks
    habits.ts                       — Zod schemas for habits, habitLogs
    journal.ts                      — Zod schemas for journalEntries
    reviews.ts                      — Zod schemas for reviews
    notes.ts                        — Zod schemas for notes
    knowledge.ts                    — Zod schemas for knowledge resources
    skills.ts                       — Zod schemas for skills, roadmapItems, practiceSessions, skillNotes
    calendar.ts                     — Zod schemas for calendarEvents
    focus-sessions.ts               — Zod schemas for focusSessions, focusBlocks, availabilitySlots
    notifications.ts                — Zod schemas for notifications
    settings.ts                     — Zod schemas for settings

  hooks/
    index.ts                        — Barrel export
    use-goals.ts                    — useGoals hook
    use-projects.ts                 — useProjects hook
    use-tasks.ts                    — useTasks hook
    use-habits.ts                   — useHabits hook
    use-knowledge.ts                — useKnowledge hook
    use-journal.ts                  — useJournal hook
    use-reviews.ts                  — useReviews hook
    use-calendar.ts                 — useCalendarEvents hook
    use-focus-sessions.ts           — useFocusSessions hook
    use-notes.ts                    — useNotes hook

  goals.service.ts                  — goalService, keyResultService, milestoneService
  projects.service.ts               — projectService
  tasks.service.ts                  — taskService
  habits.service.ts                 — habitService, habitLogService
  journal.service.ts                — journalService
  reviews.service.ts                — reviewService
  notes.service.ts                  — noteService
  knowledge.service.ts              — knowledgeService
  skills.service.ts                 — skillService, roadmapItemService, practiceSessionService, skillNoteService
  calendar.service.ts               — calendarService
  focus-sessions.service.ts         — focusSessionService, focusBlockService, availabilitySlotService
  notifications.service.ts          — notificationService
  settings.service.ts               — settingService
```

## Repository Pattern

The `BaseRepository<T>` abstract class provides:

| Method | Description |
|--------|-------------|
| `getById(id)` | Get single record by primary key |
| `getAll(params?)` | Paginated list with filters, sort, search |
| `create(input)` | Insert a new record |
| `update(id, input)` | Update an existing record |
| `softDelete(id, userId)` | Set `deleted_at + deleted_by` |
| `restore(id)` | Clear `deleted_at + deleted_by` |
| `hardDelete(id)` | Permanently delete record |
| `exists(id)` | Check if record exists |
| `count(filters?)` | Count records matching filters |

Built-in filtering, sorting, and pagination:

```typescript
const result = await repo.getAll({
  pagination: { page: 1, pageSize: 20 },
  sort: [{ field: "created_at", direction: "desc" }],
  filters: [{ field: "status", operator: "eq", value: "active" }],
  search: "keyword",
  searchFields: ["title", "description"],
});
```

## Service Pattern

Every service returns typed `ServiceResult<T>` or `PaginatedResult<T>`:

```typescript
// Success
{ success: true, data: GoalRow, error: null }

// Failure
{ success: false, data: null, error: "A record with this value already exists" }

// Paginated
{ success: true, data: GoalRow[], error: null, count: 42, page: 1, pageSize: 20, totalPages: 3 }
```

Every `create()` method validates input with Zod before querying:

```typescript
const result = await goalService.create(
  { title: "My Goal", priority: "high" },
  userId,
  workspaceId
);

if (result.success) {
  // result.data is typed GoalRow
} else {
  // result.error is user-friendly string
}
```

## Hook Pattern

Hooks provide reactive data fetching for client components:

```typescript
"use client";

function GoalList() {
  const { data, loading, error, refetch } = useGoals({
    filters: [{ field: "status", operator: "eq", value: "active" }],
    pagination: { page: 1, pageSize: 10 },
  });

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return data.map(goal => <div key={goal.id}>{goal.title}</div>);
}
```

## Naming Convention

| Layer | Convention | Example |
|-------|-----------|---------|
| Repository class | `{Entity}Repository` | `GoalRepository` |
| Row interface | `{Entity}Row` | `GoalRow` |
| Service object | `{entity}Service` | `goalService` |
| Hook function | `use{Entity}s` | `useGoals` |
| Validator files | `{entity}.ts` | `goals.ts` |
| Schema constants | `create{Entity}Schema` | `createGoalSchema` |

## Error Handling

Database errors are never exposed directly. The error-handler maps PostgREST error codes to user-friendly messages:

| Code | User Message |
|------|-------------|
| `23505` (unique violation) | "A record with this value already exists" |
| `23503` (foreign key) | "Referenced record not found" |
| `23502` (not null) | "A required field is missing" |
| `42501` (permission) | "You don't have permission to perform this action" |
| `PGRST116` (not found) | "Record not found" |

## Performance

- `.select(fields, { count: 'exact' })` — single query with count
- `.range(page, pageSize)` — offset-based pagination
- Filter, sort, and search are applied server-side via Supabase query builders
- `notDeletedFilter()` is applied automatically in service methods to exclude soft-deleted records
- All entity repositories can use custom `selectFields` to limit columns returned
