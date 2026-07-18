/**
 * Atlas OS — Typography Scale
 *
 * Clean, readable type system inspired by Apple's Human Interface Guidelines.
 * Uses Geist as primary sans-serif (already configured in Next.js).
 *
 * Principles:
 * - No hardcoded font sizes, weights, or line heights in components.
 * - Semantic naming (display, title, body, caption) not numeric.
 * - Consistent leading (line-height) for vertical rhythm.
 */

/**
 * Font family definitions.
 */
export const fontFamily = {
  /** Primary UI font — Geist Sans */
  sans: "var(--font-geist-sans)",
  /** Monospace font — Geist Mono */
  mono: "var(--font-geist-mono)",
  /** System fallback for code blocks */
  code: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace",
} as const;

/**
 * Font weight scale.
 */
export const fontWeight = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;

/**
 * Type scale — font-size and line-height pairs.
 * Uses a 1.2 minor-third scale for harmonious progression.
 */
export const fontSize = {
  /** Caption / fine print — 11px */
  caption: "0.6875rem",
  /** Small label / metadata — 12px */
  small: "0.75rem",
  /** Body text / default — 13px */
  body: "0.8125rem",
  /** Large body / lead — 15px */
  bodyLarge: "0.9375rem",
  /** Subhead / small heading — 17px */
  subhead: "1.0625rem",
  /** Callout / emphasized body — 14px */
  callout: "0.875rem",
  /** Title 3 / section heading — 20px */
  title3: "1.25rem",
  /** Title 2 / page heading — 22px */
  title2: "1.375rem",
  /** Title 1 / major heading — 28px */
  title1: "1.75rem",
  /** Large title / hero heading — 34px */
  largeTitle: "2.125rem",
  /** Display / splash heading — 48px */
  display: "3rem",
} as const;

/**
 * Line-height scale — paired with font sizes for optimal readability.
 */
export const lineHeight = {
  tight: "1.15",
  normal: "1.35",
  relaxed: "1.5",
  loose: "1.7",
} as const;

/**
 * Letter-spacing scale.
 */
export const letterSpacing = {
  tight: "-0.02em",
  normal: "0em",
  wide: "0.02em",
  wider: "0.06em",
} as const;

/**
 * Semantic typography presets.
 * Components should reference these, not individual fontSize/lineHeight values.
 */
export const textStyles = {
  display: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.display,
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.tight,
    letterSpacing: letterSpacing.tight,
  },
  largeTitle: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.largeTitle,
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.tight,
    letterSpacing: letterSpacing.tight,
  },
  title1: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.title1,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.tight,
    letterSpacing: letterSpacing.tight,
  },
  title2: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.title2,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.tight,
  },
  title3: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.title3,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  subhead: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.subhead,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  body: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.body,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.relaxed,
    letterSpacing: letterSpacing.normal,
  },
  bodyLarge: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.bodyLarge,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.relaxed,
    letterSpacing: letterSpacing.normal,
  },
  callout: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.callout,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.relaxed,
    letterSpacing: letterSpacing.normal,
  },
  small: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.small,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.normal,
  },
  caption: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.caption,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.wide,
  },
  /** Monospace styles for code */
  code: {
    fontFamily: fontFamily.mono,
    fontSize: fontSize.small,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.relaxed,
    letterSpacing: letterSpacing.normal,
  },
  /** Label for buttons, tags, badges */
  label: {
    fontFamily: fontFamily.sans,
    fontSize: fontSize.small,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
    letterSpacing: letterSpacing.wide,
    textTransform: "uppercase" as const,
  },
} as const;

export type FontFamily = typeof fontFamily;
export type FontWeight = typeof fontWeight;
export type FontSize = typeof fontSize;
export type LineHeight = typeof lineHeight;
export type LetterSpacing = typeof letterSpacing;
export type TextStyles = typeof textStyles;