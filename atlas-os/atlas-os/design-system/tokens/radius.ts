/**
 * Atlas OS — Border Radius Scale
 *
 * Consistent corner radii for all components.
 * Uses semantic naming to match visual purpose, not pixel values.
 *
 * Principles:
 * - No hardcoded border-radius values in components.
 * - Scale progresses from subtle (micro) to pronounced (full).
 */

export const radius = {
  /** Micro — 2px — tags, badges, small indicators */
  micro: "2px",
  /** Extra small — 4px — compact inputs, small cards */
  xs: "4px",
  /** Small — 6px — buttons, inputs, standard cards */
  sm: "6px",
  /** Medium — 8px — dialogs, modals, larger cards */
  md: "8px",
  /** Large — 10px — sheets, panels */
  lg: "10px",
  /** Extra large — 12px — containers, section blocks */
  xl: "12px",
  /** 2x extra large — 16px — prominent containers */
  "2xl": "16px",
  /** Full — 9999px — pills, rounded buttons */
  full: "9999px",
} as const;

/**
 * Semantic radius aliases.
 * Components should prefer these for consistency.
 */
export const semanticRadius = {
  /** Default component radius */
  default: radius.sm,
  /** Large component / card radius */
  card: radius.md,
  /** Dialog / modal radius */
  dialog: radius.lg,
  /** Pill / tag / badge radius */
  pill: radius.full,
  /** Button radius */
  button: radius.sm,
  /** Input field radius */
  input: radius.xs,
} as const;

export type RadiusScale = typeof radius;
export type SemanticRadius = typeof semanticRadius;