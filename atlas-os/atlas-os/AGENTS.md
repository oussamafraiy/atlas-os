<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Commands

- `npm run dev` — dev server (localhost:3000)
- `npm run build` — production build
- `npm run lint` — ESLint (flat config, eslint-config-next core-web-vitals + typescript)
- No typecheck or test scripts exist yet. TypeScript is strict mode (`tsconfig.json`) but only checked via lint.

## Project structure

The actual project root is `atlas-os/atlas-os/` (nested directory, not a monorepo).

```
app/
  (app)/          # Authenticated app — wrapped in AppShell (sidebar + content)
    dashboard/
    tasks/
    today/
  (marketing)/    # Marketing/public routes (showcase/)
  layout.tsx      # Root layout — ThemeProvider wraps everything
domains/          # Domain-driven modules (each has barrel export via index.ts)
  goals/          # Goal, KeyResult, Milestone entities (OKR model)
  projects/
design-system/    # UI foundation
  tokens/         # Design tokens (colors, spacing, typography, radius, shadows, animation)
  theme/          # ThemeProvider — injects CSS custom properties via <style> tag, dark by default
  components/     # Reusable UI primitives (Button, Card, Input, Badge, ProgressBar, icons, layout)
shared/           # Cross-cutting
  components/app/ # AppShell and shared app-level components
  types/entity.ts # Base Entity, SoftDeletable, Versioned interfaces
```

## Key conventions

- **Path alias**: `@/*` maps to project root. Use `@/domains/goals`, `@/design-system/tokens`, etc.
- **State management**: Zustand stores per domain (e.g. `useGoalStore`). Entities stored as `Record<string, Entity>` by ID.
- **Validation**: Zod v4 schemas co-located with domain types (e.g. `goal.schema.ts`).
- **Entity IDs**: ULIDs (per `shared/types/entity.ts`).
- **Design tokens**: Import from `@/design-system/tokens` barrel, never individual token files. Theme is injected at runtime by ThemeProvider, not via Tailwind config.
- **Tailwind CSS v4**: Uses `@tailwindcss/postcss` plugin, not the v3 `tailwindcss` PostCSS plugin. Tailwind v4 uses `@theme inline` in CSS instead of `tailwind.config`.
- **React Compiler**: Enabled in `next.config.ts` (`reactCompiler: true`).
- **Barrel exports**: Each domain exposes everything through `index.ts`. Import from the barrel, not from individual files.
- **Domain file naming**: `{entity}.{role}.ts` — e.g. `goal.types.ts`, `goal.store.ts`, `goal.schema.ts`, `goal.actions.ts`, `goal.hooks.ts`, `goal.selectors.ts`.
- **Enums**: Use TypeScript `enum` (not union types) for domain statuses and priorities. Schemas use `z.nativeEnum()`.
- **`.npmrc`**: Sets `prefix=/home/mx/.npm-global` — global installs go to a custom path.

## Things that don't exist yet

No tests, no CI, no Docker, no `.env` files, no Makefile. This is early-stage (single commit). When adding tests or typecheck scripts, add corresponding npm scripts to `package.json`.
