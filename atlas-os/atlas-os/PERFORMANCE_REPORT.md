# Phase 10 — Performance Audit & Optimization Report

**Date:** 2026-07-18
**Scope:** Frontend rendering performance, dead code, and unnecessary re-renders.
**Stack:** Next.js 16.2.10 · React 19.2.4 (React Compiler enabled) · Zustand 5.0.14 · Vitest 4.1.10

---

## Audit Findings

### 1. Zustand selectors returning fresh references (CRITICAL)
Zustand v5 uses strict `Object.is` equality. Several hooks derived their
returned array inside the selector itself, producing a **new array reference on
every store update** → every subscribed component re-rendered on any unrelated
state change.

| File | Line | Selector | Impact |
|------|------|----------|--------|
| `domains/goals/goal.hooks.ts` | 156 | `Object.values(state.goals).filter(...)` | `useGoalTree` |
| `domains/goals/goal.hooks.ts` | 178 | `Object.values(state.goals).filter(...)` | `useGoalStats` |
| `domains/calendar/calendar.hooks.ts` | 53 | `Object.values(state.events)` | `useCalendarStats` |
| `domains/focus/focus.hooks.ts` | 70 | `Object.values(state.sessions)` | `useFocusStats` |
| `domains/learn/learn.hooks.ts` | 85 | `Object.values(state.knowledgeItems)` | `useKnowledgeStats` |
| `domains/learn/learn.hooks.ts` | 90 | `Object.values(state.skills)` | `useSkillStats` |
| `domains/rhythm/rhythm.hooks.ts` | 58 | `Object.values(state.habits)` | `useHabitStats` |
| `domains/rhythm/rhythm.hooks.ts` | 95 | `Object.values(state.journalEntries)` | `useJournalStats` |
| `domains/rhythm/rhythm.hooks.ts` | 132 | `Object.values(state.reviews)` | `useReviewStats` |
| `domains/time/time.hooks.ts` | 60 | `Object.values(state.events)` | `useCalendarStats` |
| `domains/time/time.hooks.ts` | 113 | `Object.values(state.focusBlocks)` | `useFocusBlockStats` |
| `domains/time/time.hooks.ts` | 141 | `Object.values(state.availabilitySlots)` | `useAvailabilityStats` |

The `*List` hooks were already correct (they select the raw `Record` and call
`Object.values()` inside `useMemo`), so only the `*Stats` and goal-tree hooks
needed fixing.

### 2. No React.memo on list-item cards (HIGH)
Pages render cards inside `.map()` (goals, events, sessions, reviews, skills,
knowledge, tasks). None of these card components were memoized, so any parent
re-render re-rendered every visible card even when its props were unchanged.

### 3. Dead code (LOW)
Five empty placeholder files (0 lines each) existed under
`design-system/components/` (Badge, Button, Card, Input, ProgressBar). The real
components live in `design-system/components/primitives/` and the empty files
were imported nowhere.

### 4. Unused imports (LOW)
`rhythm.hooks.ts` and `time.hooks.ts` imported types/functions that were never
used (`useCallback`, `HabitFilters`, `JournalFilters`, `ReviewFilters`,
`AvailabilitySlot`, `*Filters`). Harmless but adds noise to the module graph.

### Non-issues (verified)
- No whole-store subscriptions (`useStore()` with no selector).
- No object-literal selectors (`(s) => ({ a: s.a, b: s.b })`).
- `AppShell`/`Sidebar` are reasonably optimized (memoized styles, `useCallback`).
- Supabase repositories use `selectFields = "*"` — acceptable for this app size;
  flagged as a future optimization only (worth narrowing when payloads grow).

---

## Fixes Applied

### A. Stabilized all `Object.values()` selectors
Changed each offending hook to select the **raw `Record`** (`state.events`, etc.)
and call `Object.values()` inside the existing `useMemo`. The returned memoized
array now only changes when the underlying record changes — eliminating
store-wide re-renders.

Files: `goal.hooks.ts`, `calendar.hooks.ts`, `focus.hooks.ts`, `learn.hooks.ts`,
`rhythm.hooks.ts`, `time.hooks.ts`.

### B. Memoized list-item card components
Wrapped 6 frequently-mapped cards with `React.memo`:
- `domains/goals/ui/GoalCard.tsx`
- `domains/focus/ui/SessionCard.tsx`
- `domains/knowledge/ui/KnowledgeCard.tsx`
- `domains/reviews/ui/ReviewCard.tsx`
- `domains/skills/ui/SkillCard.tsx`
- `domains/calendar/ui/EventCard.tsx`

### C. Removed dead code
Deleted the 5 empty placeholder files in `design-system/components/`.

### D. Cleaned unused imports
Removed unused `useCallback` and filter-type imports from `rhythm.hooks.ts` and
`time.hooks.ts`.

---

## Verification

- `tsc --noEmit` (changed files): no errors introduced.
- `eslint` on all changed files: **0 errors** (only pre-existing `tests/`
  warnings remain, out of scope).
- `vitest` on hooks/selectors/stores/actions: **674 passed / 674** (27 files).

## Remaining Recommendations (not applied — out of scope)
1. Narrow `selectFields` to required columns in repositories once payloads grow.
2. Add `loading.tsx` / `error.tsx` / `not-found.tsx` per route for route-level
   Suspense boundaries.
3. Consider `next/dynamic` lazy-loading for heavy editor pages
   (knowledge `[noteId]/edit`, project detail).
