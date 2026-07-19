# Atlas OS — Accessibility Audit Report

**Date:** 2026-07-18
**Scope:** ARIA, Keyboard Navigation, Focus Trap, Skip Links, Color Contrast, Screen Reader support across `app/`, `shared/`, and `design-system/`.
**Verdict:** Partial / Not production-ready. Forms and the Modal are reasonably accessible; navigation, landmarks, focus management, and color contrast have material gaps.

---

## 1. ARIA

**Strengths**
- Form controls are well-labeled: `aria-label` on search inputs, selects, and title/tag fields across knowledge, learn, goals, focus pages (169 `aria-*`/`role` usages in app code).
- `Input` primitive auto-associates `<label htmlFor>` with the input `id`, sets `aria-invalid` and `aria-describedby` for errors/descriptions, and renders errors with `role="alert"`.
- `Modal` uses `role="dialog"` + `aria-modal="true"`.

**Gaps**
- **No landmark roles.** `AppShell` renders a bare `<div>` wrapper with `<nav>` (Sidebar) and `<main>`, but the root has no `<header>`/`<footer>`, and pages render content directly into `<main>` without `<section>`/`aria-labelledby`. Screen-reader rotor has no page regions.
- **Interactive non-semantic elements.** Many clickable surfaces (goal cards, task rows, project cards, event cards, list items) are `<div onClick>` with no `role`, `tabIndex`, or keyboard handler. SR users cannot reach or activate them.
- **Modal missing labelling.** `Modal` has no `aria-labelledby`/`aria-describedby`; the title text is a plain `<div>`, so the dialog has no accessible name.
- **Icons not hidden.** Inline SVGs (Sidebar, badges) lack `aria-hidden="true"`, so they are announced as empty/garbage.
- **`today` CheckCircle** is a correct exception (`role="checkbox"`, `aria-checked`, `tabIndex`, keydown) — this pattern should be the template for other custom controls.

## 2. Keyboard Navigation

**Strengths**
- `CheckCircle` (today) and several `handleKeyDown` handlers implement Enter/Space activation.
- `Cmd/Ctrl+K` focuses search on knowledge/learn pages.

**Gaps**
- **Most clickable divs are mouse-only.** No `tabIndex`/`onKeyDown` on cards, list rows, filters-as-divs.
- **No global keyboard handler.** `Cmd/Ctrl+K` is per-page, not app-wide; no global shortcuts for navigation/command palette.
- **Focus order not managed** for modals or dynamically inserted content.

## 3. Focus Trap

**Critical gap**
- `Modal` (`design-system/components/primitives/Modal.tsx`) does **not** trap focus:
  - No initial focus moved into the dialog on open.
  - No Tab/Shift+Tab cycling confinement (focus can escape to background).
  - No focus **restore** to the trigger element on close.
  - Escape-to-close works; `document.body.style.overflow` is locked (good) but focus is not.
- This fails WCAG 2.4.3 (Focus Order) and the modal keyboard pattern.

## 4. Skip Links

**Gap**
- **No skip link** ("Skip to main content") anywhere. Keyboard/SR users must tab through the entire sidebar on every route. First focusable element is the sidebar toggle, not main content.

## 5. Color Contrast

**Risk (unverified, needs tooling)**
- Dark theme: background `#0a0a0a` (page) / `#f5f5f7`–`#0a0a0a` tokens; text tokens include `fgTertiary: #86868b` and `fgQuaternary: #aeaeb2`.
- `#86868b` on `#0a0a0a` ≈ **contrast ratio ~4.6:1** (passes AA for normal text at the boundary, fails for the `#aeaeb2`/`tertiary` small-text combos and any disabled/placeholder text).
- Light theme tokens (`#6e6e73` on `#ffffff` ≈ 4.5:1) are borderline.
- **Action required:** run a contrast audit (e.g. axe / Colour Contrast Analyser) against `textStyles` + `semanticColors`. Placeholder text and `tertiary`/`disabled` text are the most likely failures.
- No `prefers-contrast` / `forced-colors` (Windows High Contrast) support.

## 6. Screen Reader

**Strengths**
- `Input` error uses `role="alert"` (announced).
- `aria-label` on icon-free inputs gives SR context.

**Gaps**
- **No live regions** for async state: loading, errors, and "saved" confirmations in pages (goals, tasks, projects) are visual-only — SR users get no announcement. (Note: `error.tsx`/`loading.tsx` boundaries were recently added but lack `aria-live`.)
- **Modal** has no accessible name and no `aria-labelledby`.
- **Dynamic lists** (filtered results) do not announce count changes.
- **Icons/links without text** (e.g. icon-only sidebar items) need `aria-label` or visually-hidden text.

---

## Priority Fix List

| # | Issue | WCAG | Severity |
|---|-------|------|----------|
| 1 | Modal focus trap + restore + `aria-labelledby` | 2.1.2, 2.4.3 | High |
| 2 | Landmark regions (`<header>`/`<nav>`/`<main>`/`<footer>`, `aria-labelledby` on sections) | 1.3.1 | High |
| 3 | Skip-to-main-content link | 2.4.1 | High |
| 4 | Make clickable divs keyboard-accessible (`role`+`tabIndex`+keydown) or use `<button>` | 2.1.1 | High |
| 5 | Color-contrast audit + fix tertiary/placeholder/disabled text | 1.4.3 | Medium |
| 6 | `aria-hidden` on decorative SVGs | 1.1.1 | Medium |
| 7 | Live regions for loading/error/success state | 4.1.3 | Medium |
| 8 | Global keyboard shortcuts / command palette | 2.1.1 | Low |
| 9 | `prefers-contrast` / `forced-colors` support | 1.4.1 | Low |

## What's already good (keep)
- `Input` primitive (label/error/description association).
- `today` `CheckCircle` custom-control pattern.
- Form `aria-label`s throughout.
- `role="dialog"` + `aria-modal` on Modal (foundation to build #1 on).
- New `error.tsx`/`loading.tsx`/`not-found.tsx` boundaries (add `aria-live`/`role="alert"`).

## Verification notes
- No automated a11y tool (axe/pa11y/Lighthouse) was executed (not installed in this environment).
- Contrast ratios above are **estimates**; confirm with a contrast checker against the actual computed token values.
- Build (`npm run build`) is unaffected by these findings (no code changes made in this audit).
