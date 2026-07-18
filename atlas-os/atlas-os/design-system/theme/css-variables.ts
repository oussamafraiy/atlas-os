/**
 * Atlas OS — CSS Custom Properties Generator
 *
 * Generates CSS custom property declarations from design tokens.
 * Supports dark and light theme variants.
 *
 * Usage:
 *   inject into DOM via <style> tag or inline in globals.css
 *   import { generateCssVariables } from '@design-system/theme'
 */

import {
  neutral,
  accent,
  status,
  utility,
  semanticColors,
  spacing,
  radius,
  shadows,
  duration,
  easing,
  fontFamily,
  fontWeight,
  fontSize,
  lineHeight,
  letterSpacing,
} from "../tokens";

/**
 * Converts a nested object to flat CSS custom property entries.
 * Key path becomes the variable name: { surface: { page: "#000" } } → --surface-page: #000
 */
function flattenToCssVars(
  obj: Record<string, unknown>,
  prefix: string = ""
): Record<string, string> {
  const result: Record<string, string> = {};

  for (const [key, value] of Object.entries(obj)) {
    const varName = prefix ? `${prefix}-${key}` : key;

    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(result, flattenToCssVars(value as Record<string, unknown>, varName));
    } else {
      result[`--${varName.replace(/_/g, "-")}`] = String(value);
    }
  }

  return result;
}

/**
 * Neutral palette variables.
 */
function generateNeutralVars(): Record<string, string> {
  return {
    "--bg-primary": neutral.bgPrimary,
    "--bg-secondary": neutral.bgSecondary,
    "--bg-tertiary": neutral.bgTertiary,
    "--bg-quaternary": neutral.bgQuaternary,
    "--fg-primary": neutral.fgPrimary,
    "--fg-secondary": neutral.fgSecondary,
    "--fg-tertiary": neutral.fgTertiary,
    "--fg-quaternary": neutral.fgQuaternary,
    "--border-primary": neutral.borderPrimary,
    "--border-secondary": neutral.borderSecondary,
    "--border-tertiary": neutral.borderTertiary,
  };
}

/**
 * Accent color variables.
 */
function generateAccentVars(): Record<string, string> {
  return Object.fromEntries(
    Object.entries(accent).map(([key, value]) => [`--accent-${key.replace(/([A-Z])/g, "-$1").toLowerCase()}`, value])
  );
}

/**
 * Status color variables.
 */
function generateStatusVars(): Record<string, string> {
  return Object.fromEntries(
    Object.entries(status).map(([key, value]) => [`--status-${key}`, value])
  );
}

/**
 * Utility color variables.
 */
function generateUtilityVars(): Record<string, string> {
  return {
    "--overlay": utility.overlay,
    "--focus": utility.focus,
    "--skeleton": utility.skeleton,
    "--skeleton-highlight": utility.skeletonHighlight,
  };
}

/**
 * Semantic color variables.
 */
function generateSemanticColorVars(): Record<string, string> {
  return flattenToCssVars(semanticColors as unknown as Record<string, unknown>, "color");
}

/**
 * Generate the full CSS variable declarations for the dark theme.
 */
export function generateDarkThemeVariables(): string {
  const vars: Record<string, string> = {
    ...generateNeutralVars(),
    ...generateAccentVars(),
    ...generateStatusVars(),
    ...generateUtilityVars(),
    ...generateSemanticColorVars(),
  };

  return Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
}

/**
 * Generate light theme overrides.
 */
export function generateLightThemeVariables(): string {
  return `  --bg-primary: #ffffff;
  --bg-secondary: #f5f5f7;
  --bg-tertiary: #f0f0f2;
  --bg-quaternary: #e8e8ec;
  --fg-primary: #1d1d1f;
  --fg-secondary: #6e6e73;
  --fg-tertiary: #86868b;
  --fg-quaternary: #aeaeb2;
  --border-primary: #d2d2d7;
  --border-secondary: #e5e5ea;
  --border-tertiary: #f0f0f2;
  --overlay: rgba(0, 0, 0, 0.3);`;
}

/**
 * Generate spacing variables.
 */
export function generateSpacingVariables(): string {
  const vars = flattenToCssVars(spacing as unknown as Record<string, unknown>, "space");
  return Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
}

/**
 * Generate radius variables.
 */
export function generateRadiusVariables(): string {
  const vars = flattenToCssVars(radius as unknown as Record<string, unknown>, "radius");
  return Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
}

/**
 * Generate shadow variables.
 */
export function generateShadowVariables(): string {
  const vars = flattenToCssVars(shadows as unknown as Record<string, unknown>, "shadow");
  return Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
}

/**
 * Generate typography variables.
 */
export function generateTypographyVariables(): string {
  const vars: Record<string, string> = {};

  // Font families
  vars["--font-sans"] = fontFamily.sans;
  vars["--font-mono"] = fontFamily.mono;

  // Font sizes
  Object.entries(fontSize).forEach(([key, value]) => {
    vars[`--fs-${key.replace(/([A-Z])/g, "-$1").toLowerCase()}`] = value;
  });

  // Font weights
  Object.entries(fontWeight).forEach(([key, value]) => {
    vars[`--fw-${key}`] = value;
  });

  // Line heights
  Object.entries(lineHeight).forEach(([key, value]) => {
    vars[`--lh-${key}`] = value;
  });

  // Letter spacing
  Object.entries(letterSpacing).forEach(([key, value]) => {
    vars[`--ls-${key}`] = value;
  });

  return Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
}

/**
 * Generate animation variables.
 */
export function generateAnimationVariables(): string {
  const vars: Record<string, string> = {};

  Object.entries(duration).forEach(([key, value]) => {
    vars[`--duration-${key}`] = value;
  });

  Object.entries(easing).forEach(([key, value]) => {
    vars[`--easing-${key}`] = value;
  });

  return Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
}

/**
 * Generate the complete CSS string for the design system.
 * Includes: colors (dark), spacing, radius, shadows, typography, animation.
 * Light theme variables are included in a separate rule.
 */
export function generateFullCss(): string {
  return `/* Atlas OS — Design System CSS Variables */
/* Auto-generated from design-system/tokens. Do not edit directly. */

/* Dark theme (default) */
:root {
${generateDarkThemeVariables()}

${generateSpacingVariables()}

${generateRadiusVariables()}

${generateShadowVariables()}

${generateTypographyVariables()}

${generateAnimationVariables()}
}

/* Light theme */
.light,
[data-theme="light"] {
${generateLightThemeVariables()}
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0ms !important;
    transition-duration: 0ms !important;
  }
}
`;
}