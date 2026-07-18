/**
 * Atlas OS — Semantic Color Tokens
 *
 * Dark-first design system.
 * All values default to dark theme.
 * Light theme overrides can be defined as a separate palette.
 *
 * Principles:
 * - Every color is semantic, not primitive.
 * - Components never use raw hex values.
 * - Scalable: new surfaces, accents, or themes add entries, not override.
 */

/**
 * Neutral palette used for backgrounds, text, borders.
 * Named by hierarchy (primary → quaternary) not by lightness.
 */
export const neutral = {
  /** Main page background */
  bgPrimary: "#0a0a0a",
  /** Card / elevated surface background */
  bgSecondary: "#141414",
  /** Modal / dropdown / tooltip background */
  bgTertiary: "#1c1c1e",
  /** Hover state for elevated surfaces */
  bgQuaternary: "#252527",

  /** Primary text / high-emphasis content */
  fgPrimary: "#f5f5f7",
  /** Secondary text / medium-emphasis */
  fgSecondary: "#86868b",
  /** Tertiary text / low-emphasis, placeholders */
  fgTertiary: "#6e6e73",
  /** Quaternary text / disabled, metadata */
  fgQuaternary: "#48484a",

  /** High-contrast borders (cards, inputs) */
  borderPrimary: "#38383a",
  /** Low-contrast borders (dividers, disabled) */
  borderSecondary: "#2c2c2e",
  /** Subtle borders (separators, table rows) */
  borderTertiary: "#1c1c1e",
} as const;

/**
 * Accent palette for interactive elements and brand moments.
 * Each accent has a base and hover variant.
 */
export const accent = {
  blue: "#0071e3",
  blueHover: "#0077ed",
  blueActive: "#0068d1",

  green: "#30d158",
  greenHover: "#34c759",
  greenActive: "#28ba45",

  red: "#ff453a",
  redHover: "#ff3b30",
  redActive: "#e6352b",

  orange: "#ff9f0a",
  orangeHover: "#ff9500",
  orangeActive: "#e68600",

  purple: "#bf5af2",
  purpleHover: "#af52de",
  purpleActive: "#9b45cc",

  yellow: "#ffd60a",
  yellowHover: "#ffcc00",
  yellowActive: "#e6b800",
} as const;

/**
 * Status palette for system feedback (success, warning, error, info).
 * Shares values with accent for visual consistency.
 */
export const status = {
  success: "#30d158",
  successBg: "rgba(48, 209, 88, 0.12)",
  successBorder: "rgba(48, 209, 88, 0.3)",

  warning: "#ff9f0a",
  warningBg: "rgba(255, 159, 10, 0.12)",
  warningBorder: "rgba(255, 159, 10, 0.3)",

  error: "#ff453a",
  errorBg: "rgba(255, 69, 58, 0.12)",
  errorBorder: "rgba(255, 69, 58, 0.3)",

  info: "#64d2ff",
  infoBg: "rgba(100, 210, 255, 0.12)",
  infoBorder: "rgba(100, 210, 255, 0.3)",
} as const;

/**
 * Utility colors used for overlays, backdrops, and special effects.
 */
export const utility = {
  /** Modal / sheet backdrop */
  overlay: "rgba(0, 0, 0, 0.6)",
  /** Focus ring */
  focus: "rgba(0, 113, 227, 0.5)",
  /** Skeleton loading shimmer base */
  skeleton: "#1c1c1e",
  /** Skeleton loading shimmer highlight */
  skeletonHighlight: "#252527",
  /** Black (for absolute values like shadows) */
  black: "#000000",
  /** White (for absolute values like text on accents) */
  white: "#ffffff",
  /** Transparency helper */
  transparent: "transparent",
} as const;

/**
 * Flat record of all color tokens.
 * Useful for generating CSS custom properties.
 */
export const colors = {
  ...neutral,
  ...Object.fromEntries(
    Object.entries(accent).map(([key, value]) => [`accent${key.charAt(0).toUpperCase() + key.slice(1)}`, value])
  ),
  ...Object.fromEntries(
    Object.entries(status).map(([key, value]) => [`status${key.charAt(0).toUpperCase() + key.slice(1)}`, value])
  ),
  ...utility,
} as const;

/**
 * Semantic alias tokens for common CSS properties.
 * These are the tokens components should reference.
 */
export const semanticColors = {
  /** Surface backgrounds — use these, not `neutral` directly */
  surface: {
    page: neutral.bgPrimary,
    card: neutral.bgSecondary,
    elevated: neutral.bgTertiary,
    hover: neutral.bgQuaternary,
  },
  /** Text colors */
  text: {
    primary: neutral.fgPrimary,
    secondary: neutral.fgSecondary,
    tertiary: neutral.fgTertiary,
    disabled: neutral.fgQuaternary,
    inverse: utility.white,
    onAccent: utility.white,
  },
  /** Border colors */
  border: {
    default: neutral.borderPrimary,
    subtle: neutral.borderSecondary,
    faint: neutral.borderTertiary,
    focus: utility.focus,
  },
  /** Interactive element colors */
  interactive: {
    primary: accent.blue,
    primaryHover: accent.blueHover,
    primaryActive: accent.blueActive,
    danger: accent.red,
    dangerHover: accent.redHover,
    success: accent.green,
    successHover: accent.greenHover,
  },
  /** System feedback colors */
  feedback: {
    success: status.success,
    successBg: status.successBg,
    successBorder: status.successBorder,
    warning: status.warning,
    warningBg: status.warningBg,
    warningBorder: status.warningBorder,
    error: status.error,
    errorBg: status.errorBg,
    errorBorder: status.errorBorder,
    info: status.info,
    infoBg: status.infoBg,
    infoBorder: status.infoBorder,
  },
  /** Overlay / misc */
  overlay: utility.overlay,
  skeleton: utility.skeleton,
  skeletonHighlight: utility.skeletonHighlight,
} as const;

export type NeutralPalette = typeof neutral;
export type AccentPalette = typeof accent;
export type StatusPalette = typeof status;
export type UtilityPalette = typeof utility;
export type ColorTokens = typeof colors;
export type SemanticColors = typeof semanticColors;