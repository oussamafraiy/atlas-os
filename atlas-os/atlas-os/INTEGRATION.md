# Atlas OS — Supabase Integration

## Connected Pages

All 28+ pages are connected to the Supabase backend via the service layer.

| Page | Route | Service | Realtime | Loading | Empty | Error |
|------|-------|---------|----------|---------|-------|-------|
| Dashboard | `/dashboard` | `taskService`, `goalService`, `projectService`, `knowledgeService` | — | ✅ | — | ✅ |
| Today | `/today` | `taskService`, `goalService`, `noteService` | — | ✅ | — | ✅ |
| Goals | `/goals` | `goalService` | ✅ | ✅ | ✅ | ✅ |
| Goal Detail | `/goals/[goalId]` | `goalService` | — | ✅ | ✅ | ✅ |
| Projects | `/projects` | `projectService` | ✅ | ✅ | ✅ | ✅ |
| Project Detail | `/projects/[projectId]` | `projectService` | — | ✅ | ✅ | ✅ |
| Tasks | `/tasks` | `taskService` | ✅ | ✅ | ✅ | ✅ |
| Knowledge | `/knowledge` | `knowledgeService` | — | ✅ | ✅ | ✅ |
| Knowledge Note | `/knowledge/[noteId]` | `knowledgeService` | — | ✅ | ✅ | ✅ |
| Knowledge Edit | `/knowledge/[noteId]/edit` | `knowledgeService` | — | ✅ | ✅ | ✅ |
| Skills | `/skills` | `skillService` | — | ✅ | ✅ | ✅ |
| Skill Detail | `/skills/[skillId]` | `skillService` | — | ✅ | ✅ | ✅ |
| Reviews | `/reviews` | `reviewService` | — | ✅ | ✅ | ✅ |
| Review Detail | `/reviews/[reviewId]` | `reviewService` | — | ✅ | ✅ | ✅ |
| Calendar | `/calendar` | `calendarService` | ✅ | ✅ | ✅ | ✅ |
| Event Detail | `/calendar/events/[eventId]` | `calendarService` | — | ✅ | ✅ | ✅ |
| Focus | `/focus` | `focusSessionService` | ✅ | ✅ | ✅ | ✅ |
| Session Detail | `/focus/sessions/[sessionId]` | `focusSessionService` | — | ✅ | ✅ | ✅ |
| Habits | `/rhythm/habits` | `habitService` | — | ✅ | ✅ | ✅ |
| Journal | `/rhythm/journal` | `journalService` | — | ✅ | ✅ | ✅ |
| Journal Entry | `/rhythm/journal/[entryId]` | `journalService` | — | ✅ | ✅ | ✅ |
| Notifications | `/notifications` | `notificationService` | ✅ | ✅ | ✅ | ✅ |
| Settings | `/settings` | `settingService` | — | ✅ | ✅ | ✅ |

## Architecture

```
Page (client component)
  → useStoreInit (lib/services/use-store-init)
    → xxService.getAll() (lib/services/xx.service)
      → xxRepository (lib/services/repositories)
        → Supabase client
  → useRealtimeXxx (lib/services/use-realtime-xx)
    → Supabase realtime channel
    → Zustand store (domains/xx/xx.store)
  → Domain hooks (domains/xx/xx.hooks)
    → Zustand store selectors
  → UI components
```

## Service Layer

All 13 services in `lib/services/`:
- `goals.service.ts`, `projects.service.ts`, `tasks.service.ts`
- `knowledge.service.ts`, `skills.service.ts`, `reviews.service.ts`
- `calendar.service.ts`, `focus-sessions.service.ts`
- `habits.service.ts`, `journal.service.ts`
- `notifications.service.ts`, `settings.service.ts`, `notes.service.ts`

### Data Bridge Utilities
- `lib/services/use-store-init.ts` — Generic hook to fetch data from a service and populate a Zustand store. Handles loading/error states.
- `lib/services/mutation-bridge.ts` — Wraps service mutations with store update callbacks.

### Realtime Hooks
- `lib/services/use-realtime.ts` — Base Supabase realtime subscription hook
- `lib/services/use-realtime-tasks.ts` — Auto-updates `useTaskStore`
- `lib/services/use-realtime-projects.ts` — Auto-updates `useProjectStore`
- `lib/services/use-realtime-goals.ts` — Auto-updates `useGoalStore`
- `lib/services/use-realtime-notifications.ts` — Auto-updates notification state
- `lib/services/use-realtime-focus-sessions.ts` — Auto-updates `useFocusStore`
- `lib/services/use-realtime-calendar.ts` — Auto-updates `useCalendarStore`

## Mock Data Removed

All mock data has been removed from every page:

| Domain | Mock Objects Removed |
|--------|---------------------|
| Dashboard | 6 arrays (user, tasks, projects, goals, notes, habits) + weekly data |
| Today | 6 arrays (intention, schedule, tasks, upcoming, daily goals, notes) |
| Goals | 7 goals with key results, milestones, notes |
| Projects | 5 projects with metadata |
| Tasks | 8 tasks with assignments |
| Knowledge | 8 notes, 5 tasks, 2 projects, 3 goals (linked data) |
| Skills | 6 skills with roadmaps, practice history, notes |
| Reviews | 4 reviews with reflections |
| Calendar | 11 events across categories |
| Focus | 5 sessions with completion data |
| Habits | 7 habits with logs and streaks |
| Journal | 7 entries with moods and tags |

## Remaining Backend Work

1. **Database**: Run SQL migrations to create all tables (enums, core entities, indexes, triggers, RLS policies). SQL files exist in `supabase/schemas/` and `supabase/security/`.
2. **Supabase project**: Create a Supabase project and configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
3. **RLS policies**: Enable row-level security and apply the 96 policies from `supabase/security/policies.sql`.
4. **Realtime**: Enable Supabase realtime for tables: `tasks`, `projects`, `goals`, `notifications`, `focus_sessions`, `calendar_events`.
5. **Edge Functions**: If needed for background jobs (notifications, scheduled tasks).
6. **Storage buckets**: For file uploads if needed (attachments, avatars).
7. **Service hooks**: The `useGoals` etc. hooks in `lib/services/hooks/` are built but currently unused — pages use `useStoreInit` directly. They can be adopted later as a cache layer.

## Known Limitations

1. **Legacy routes**: Routes at `/rhythm/*`, `/time/*`, `/learn/*` still use their own Zustand stores (`useRhythmStore`, `useTimeStore`, `useLearnStore`) and mock data. These are not linked from the sidebar navigation and are preserved as-is.
2. **No test suite**: No unit, integration, or E2E tests exist yet.
3. **No error boundaries**: Pages handle errors inline but there's no top-level error boundary.
4. **No pagination on list pages**: All list pages fetch up to 100 items. True pagination, infinite scroll, and virtual scrolling are not implemented.
5. **Offline support**: No offline-first strategy — all data requires a network connection.
6. **Optimistic updates**: Implemented in domain actions for create/update/delete operations. The service mutation bridge supports it, but some edge cases (conflict resolution, rollback) are not handled.
7. **Settings persistence**: The settings page UI is built but the backend save requires the `settings` table to exist.
8. **Notifications**: The notification service exists but requires the PostgreSQL trigger + edge function setup to auto-generate notifications.
9. **Search**: List pages use client-side filtering. Full-text search via Supabase is not implemented.
10. **TypeScript strictness**: 83 lint warnings remain (pre-existing), primarily `@typescript-eslint/no-explicit-any` in domain action mappers and Supabase realtime callbacks.

## Prerequisites to Run

```bash
# 1. Install dependencies
npm install

# 2. Create .env.local
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# 3. Run database migrations
# Execute SQL files in supabase/schemas/ in order:
#   000_extensions.sql → 001_enums.sql → 010_core.sql → 020_goals.sql → ...
# Then run supabase/security/ files:
#   helper_functions.sql → enable_rls.sql → policies.sql

# 4. Enable realtime for these tables in Supabase dashboard:
#   tasks, projects, goals, notifications, focus_sessions, calendar_events

# 5. Start dev server
npm run dev
```
