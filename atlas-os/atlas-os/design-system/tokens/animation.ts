/**
 * Atlas OS — Animation & Motion Tokens
 *
 * Minimal, purposeful motion design.
 * Follows Apple's guidelines: smooth, fast, and unobtrusive.
 *
 * Principles:
 * - No hardcoded transition values in components.
 * - Duration and easing are semantic (enter, exit, emphasis).
 * - Reduce motion preference respected.
 */

/**
 * Duration scale for animations.
 * Ranges from instant (50ms) to slow (500ms).
 */
export const duration = {
  /** Instant — 50ms — micro-interactions, color changes */
  instant: "50ms",
  /** Fast — 100ms — hover states, subtle feedback */
  fast: "100ms",
  /** Normal — 200ms — standard UI transitions */
  normal: "200ms",
  /** Slow — 300ms — panel reveals, modal entries */
  slow: "300ms",
  /** Slower — 400ms — large element animations */
  slower: "400ms",
  /** Slowest — 500ms — page transitions, elaborate animations */
  slowest: "500ms",
} as const;

/**
 * Easing functions for different motion qualities.
 */
export const easing = {
  /** Standard ease for most UI animations */
  default: "cubic-bezier(0.25, 0.1, 0.25, 1)",
  /** Enter — elements appearing (scale up, fade in) */
  enter: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
  /** Exit — elements disappearing (scale down, fade out) */
  exit: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
  /** Emphasis — spring-like bounce for attention-grabbing motion */
  emphasis: "cubic-bezier(0.68, -0.3, 0.265, 1.55)",
  /** Linear — for color transitions, opacity changes */
  linear: "linear",
} as const;

/**
 * Keyframe delay scale for staggered animations.
 */
export const delay = {
  none: "0ms",
  xs: "50ms",
  sm: "100ms",
  md: "150ms",
  lg: "200ms",
  xl: "300ms",
} as const;

/**
 * Semantic animation presets.
 * Components should reference these for consistent motion behavior.
 */
export const animationPresets = {
  /** Quick feedback — hover, focus, active states */
  feedback: {
    duration: duration.fast,
    easing: easing.default,
  },
  /** Element entry — fade in + slight scale up */
  enter: {
    duration: duration.normal,
    easing: easing.enter,
  },
  /** Element exit — fade out + slight scale down */
  exit: {
    duration: duration.normal,
    easing: easing.exit,
  },
  /** Modal / dialog overlay appearance */
  overlay: {
    duration: duration.slow,
    easing: easing.default,
  },
  /** Panel / sheet slide in */
  panel: {
    duration: duration.slower,
    easing: easing.enter,
  },
  /** Page transition */
  page: {
    duration: duration.slow,
    easing: easing.default,
  },
  /** Emphasis / celebratory animation */
  emphasis: {
    duration: duration.slower,
    easing: easing.emphasis,
  },
} as const;

/**
 * Reduced motion overrides for accessibility.
 * Components should check `prefers-reduced-motion` and use these.
 */
export const reducedMotion = {
  duration: "0ms",
  easing: easing.linear,
} as const;

export type DurationScale = typeof duration;
export type EasingFunctions = typeof easing;
export type DelayScale = typeof delay;
export type AnimationPresets = typeof animationPresets;
export type ReducedMotion = typeof reducedMotion;