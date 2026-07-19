# Atlas OS — Performance Optimization Report

**Date:** 2026-07-18
**Scope:** Bundle Analysis, Lazy Loading, Memoization, Re-render removal, Zustand optimization, Query optimization.
**Baseline:** Next 16 App Router build, client bundle = **2.74 MB** across 61 chunks (largest shared chunks: 283 KB / 247 KB / 227 KB — framework + app entry). `npm run build` passes (exit 0).

---

## 1. Bundle Analysis

- Total client JS: **2.74 MB / 61 chunks**. This is dominated by the framework + app entry; no single route ships a huge third-party lib (no recharts/dnd/editor/monaco present).
- Dependencies are light: `@supabase/ssr`, `supabase-js`, `zod`, React 19. No charting/DnD/rich-text libs to tree-shake.
- **No `optimizePackageImports` / `modularizeImports`** is configured in `next.config.ts`. Enabling this is a safe, low-effort win for icon/util libraries if any are added; currently marginal because dep surface is small.
- **Action:** Add a `@next/bundle-analyzer` step (or `next build --analyze`) to CI to catch future regressions. Set a budget (e.g. warn > 150 KB first-load per route).

## 2. Lazy Loading

- **`next/dynamic` / `React.lazy` are used nowhere** in the app.
- Next already code-splits per route at the server level, so navigation between top-level routes doesn't pull everything. However, any heavy client-only component rendered inside a route (e.g. large forms, modals with rich content, map/calendar grids) is bundled into that route's chunk eagerly.
- **Action:** Wrap route-level "below-the-fold" or conditionally-rendered heavy components (e.g. the `KnowledgeEditor`/`NoteEditor` on the knowledge/notes routes, settings sub-panels, modal bodies) in `next/dynamic({ ssr: false })` so they load only when opened. Low risk, clear win.
- No bundle-level blocker exists today; this is preventive.

## 3. Memoization

- **Done (Phase 10):** 6 list-item cards wrapped in `React.memo` — `GoalCard`, `SessionCard`, `KnowledgeCard`, `ReviewCard`, `SkillCard`, `EventCard`. Good.
- **Gap:** Card memoization is incomplete. `TaskCard`, `ProjectCard`, `HabitCard`, `JournalCard`, and timeline/list rows are **not** memoized. With store-driven lists, an unrelated store update re-renders every row unless the row is memoized and receives stable props.
- **Action:** Apply `React.memo` to remaining list/row components and ensure props are primitives or stable references (see §4).

## 4. Remove Re-renders / Optimize Zustand

**Fixed in this audit (re-render storms):**
The following selectors returned a **newly-allocated array on every store change**, forcing a re-render of every consumer even when the underlying data was unchanged:

| File | Before | After |
|------|--------|-------|
| `domains/tasks/task.hooks.ts:87` | `useTaskStore((s) => Object.values(s.tasks).filter(...))` | select raw `s.tasks`, derive in `useMemo` |
| `app/(app)/goals/[goalId]/page.tsx:181` | `useProjectStore((s) => Object.values(s.projects))` | select raw `s.projects`, derive in `useMemo` |
| `app/(app)/projects/[projectId]/page.tsx:166` | `useGoalStore((s) => Object.values(s.goals))` | select raw `s.goals`, derive in `useMemo` |
| `app/(app)/tasks/page.tsx:76` | `useProjectStore((s) => Object.values(s.projects))` | select raw `s.projects`, derive in `useMemo` |

These 4 were missed in Phase 10 (which fixed 12 others). Now **all** store selectors return stable references (raw Record/Map or scalar); derivations happen in `useMemo`.

**Remaining gaps:**
- `useShallow` is **not used anywhere**. Multi-field object selectors (e.g. `useStore((s) => ({ a: s.a, b: s.b }))`) still create new objects each render. Audit remaining object-returning selectors and wrap with `useShallow` (or split into scalar selectors).
- Event handlers passed to memoized cards must be stable (`useCallback`) or the `React.memo` is defeated — verify `onSelect`/`onToggle` handlers are memoized at call sites.

## 5. Optimize Queries

- **All 13 repositories use `select("*")`** — every query pulls all columns including large text fields (notes body, journal content, knowledge content). For list views this is wasteful and increases payload + parse time.
- **Action:** Narrow `selectFields` to the columns each list view actually needs (id, title, status, dates, foreign keys) and only fetch full body on detail/`getById`.
  - Example: `knowledge.repository.ts` list view doesn't need full `content`/`embeddings`; `journal.repository.ts` list doesn't need full `body`.
- **Pagination:** default `pageSize = 50` (from `BaseRepository.getAll`). For long lists (tasks, knowledge) consider 20–25 with infinite scroll to cut first paint of data.
- **Count overhead:** `getAll` always requests `count: "exact"` — for large tables this is a full-table scan on the DB. Use `count: "planned"` or drop count on non-paginated list views where exact total isn't shown.

## 6. Priority Action List

| # | Area | Action | Effort | Impact |
|---|------|--------|--------|--------|
| 1 | Zustand | Use `useShallow` for remaining object selectors | Low | Med |
| 2 | Memoization | `React.memo` remaining cards/rows (Task, Project, Habit, Journal, timeline) | Low | Med |
| 3 | Queries | Narrow `selectFields` to list-view columns; full body only on detail | Med | High |
| 4 | Queries | Reduce `pageSize` (20–25) + infinite scroll on long lists | Med | Med |
| 5 | Queries | `count: "planned"` / skip count where total isn't shown | Low | Med |
| 6 | Lazy Loading | `next/dynamic` for editor/modal/settings sub-panels | Low | Med |
| 7 | Bundle | Enable `@next/bundle-analyzer` + route JS budget in CI | Low | Low (guardrail) |
| 8 | Bundle | `optimizePackageImports` in `next.config.ts` | Low | Low |

## What's already good (keep)
- 6 cards memoized (Phase 10).
- All store selectors now return stable references (12 from Phase 10 + 4 fixed here).
- Per-route code splitting by Next App Router.
- `useMemo`/`useCallback` used consistently in domain hooks (11 hook files).

## Verification
- `npm run build` passes after the 4 selector fixes (exit 0).
- No automated bundle-size budget or Lighthouse CI is configured; recommended in §6.8.
- Client bundle measured at 2.74 MB / 61 chunks from the latest build.
