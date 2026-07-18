/**
 * Atlas OS — Spacing Scale
 *
 * Based on an 8px grid with micro (4px) increments for fine-tuning.
 * All spacing in components must reference this scale.
 *
 * Principles:
 * - No magic numbers in components.
 * - Strict 8px rhythm for visual consistency.
 * - Named by semantic role, not pixel value.
 */

export const spacing = {
  /** Micro spacing — 2px — for compact icons, dividers */
  micro: "2px",
  /** Extra small — 4px — tight grouping */
  xs: "4px",
  /** Small — 6px — fine-grain adjustments */
  sm: "6px",
  /** Base — 8px — default spacing unit */
  md: "8px",
  /** Medium large — 12px — between elements */
  lg: "12px",
  /** Large — 16px — paragraph gaps, card padding */
  xl: "16px",
  /** Extra large — 20px — section spacing */
  "2xl": "20px",
  /** 2x extra large — 24px — grouped sections */
  "3xl": "24px",
  /** 3x extra large — 32px — page section gaps */
  "4xl": "32px",
  /** 4x extra large — 40px — major sections */
  "5xl": "40px",
  /** 5x extra large — 48px — page-level spacing */
  "6xl": "48px",
  /** 6x extra large — 64px — large page breaks */
  "7xl": "64px",
  /** 7x extra large — 80px — maximum comfortable spacing */
  "8xl": "80px",
  /** 8x extra large — 96px — hero/splash spacing */
  "9xl": "96px",
  /** 9x extra large — 128px — max container padding on large screens */
  "10xl": "128px",
} as const;

/**
 * Semantic spacing aliases.
 * Components should prefer these over direct `spacing` values
 * to make responsive and contextual adjustments consistent.
 */
export const semanticSpacing = {
  /** Inset padding for cards, dialogs, containers */
  inset: {
    xs: spacing.sm,
    sm: spacing.md,
    md: spacing.xl,
    lg: spacing["3xl"],
  },
  /** Stack (vertical) gap between elements */
  stack: {
    xs: spacing.xs,
    sm: spacing.sm,
    md: spacing.md,
    lg: spacing.lg,
    xl: spacing.xl,
    "2xl": spacing["3xl"],
    "3xl": spacing["5xl"],
  },
  /** Inline (horizontal) gap between elements */
  inline: {
    xs: spacing.xs,
    sm: spacing.sm,
    md: spacing.md,
    lg: spacing.lg,
    xl: spacing.xl,
  },
  /** Section padding (page-level spacing) */
  section: {
    sm: spacing["4xl"],
    md: spacing["6xl"],
    lg: spacing["8xl"],
  },
} as const;

export type SpacingScale = typeof spacing;
export type SemanticSpacing = typeof semanticSpacing;