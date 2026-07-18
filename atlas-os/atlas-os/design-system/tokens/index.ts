/**
 * Atlas OS — Design Token Barrel Export
 *
 * All design tokens in a single import point.
 * Components should import from here, never from individual token files.
 *
 * Usage:
 *   import { colors, spacing, typography } from '@design-system/tokens'
 */

export {
  neutral,
  accent,
  status,
  utility,
  colors,
  semanticColors,
} from "./colors";

export type {
  NeutralPalette,
  AccentPalette,
  StatusPalette,
  UtilityPalette,
  ColorTokens,
  SemanticColors,
} from "./colors";

export { spacing, semanticSpacing } from "./spacing";
export type { SpacingScale, SemanticSpacing } from "./spacing";

export {
  fontFamily,
  fontWeight,
  fontSize,
  lineHeight,
  letterSpacing,
  textStyles,
} from "./typography";

export type {
  FontFamily,
  FontWeight,
  FontSize,
  LineHeight,
  LetterSpacing,
  TextStyles,
} from "./typography";

export { radius, semanticRadius } from "./radius";
export type { RadiusScale, SemanticRadius } from "./radius";

export { shadows, semanticShadows } from "./shadows";
export type { ShadowScale, SemanticShadows } from "./shadows";

export {
  duration,
  easing,
  delay,
  animationPresets,
  reducedMotion,
} from "./animation";

export type {
  DurationScale,
  EasingFunctions,
  DelayScale,
  AnimationPresets,
  ReducedMotion,
} from "./animation";