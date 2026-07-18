/**
 * Atlas OS — Shadow / Elevation Scale
 *
 * Consistent elevation tokens for depth and layering.
 * Dark-first: shadows use black with varying opacity and blur.
 *
 * Principles:
 * - No hardcoded box-shadow values in components.
 * - Elevation maps to semantic layer (surface, raised, modal).
 * - Higher elevation = further from the page = softer/larger shadow.
 */

/**
 * Shadow definitions — multi-layer for natural depth.
 * Each elevation uses multiple shadows (ambient + direct light).
 */
export const shadows = {
  /** No elevation — flat surfaces */
  none: "none",
  /** Extra small — subtle depth for hovered elements */
  xs: "0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 1px rgba(0, 0, 0, 0.2)",
  /** Small — cards, buttons */
  sm: "0 1px 3px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.2)",
  /** Medium — elevated cards, dropdowns */
  md: "0 4px 6px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(0, 0, 0, 0.2)",
  /** Large — dialogs, modals */
  lg: "0 10px 15px rgba(0, 0, 0, 0.3), 0 4px 6px rgba(0, 0, 0, 0.2)",
  /** Extra large — sheets, side panels */
  xl: "0 20px 25px rgba(0, 0, 0, 0.3), 0 8px 10px rgba(0, 0, 0, 0.15)",
  /** 2x extra large — tooltips, toasts, highest layer */
  "2xl": "0 25px 50px rgba(0, 0, 0, 0.4)",
  /** Inner shadow — inset surfaces, pressed states */
  inner: "inset 0 2px 4px rgba(0, 0, 0, 0.3)",
} as const;

/**
 * Semantic elevation aliases.
 * Components should reference these, not `shadows` directly.
 */
export const semanticShadows = {
  /** Default card surface */
  card: shadows.sm,
  /** Raised on hover */
  cardHover: shadows.md,
  /** Dropdown / popover */
  popover: shadows.lg,
  /** Dialog / modal backdrop */
  dialog: shadows.xl,
  /** Highest z-index elements (toast, tooltip) */
  toast: shadows["2xl"],
  /** Inset pressed state */
  pressed: shadows.inner,
} as const;

export type ShadowScale = typeof shadows;
export type SemanticShadows = typeof semanticShadows;