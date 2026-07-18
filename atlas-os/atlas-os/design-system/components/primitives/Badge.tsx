/**
 * Atlas OS — Badge Primitive
 *
 * Compact label for status, categories, counts, and metadata.
 * All visual properties reference design tokens — no hardcoded values.
 *
 * Variants:
 *   - default → Neutral gray badge
 *   - success → Green badge for positive states
 *   - warning → Orange badge for cautionary states
 *   - error   → Red badge for error states
 *   - info    → Blue badge for informational states
 *
 * Sizes: sm, md
 */

"use client";

import { forwardRef, type HTMLAttributes, type ElementRef } from "react";

import { semanticColors } from "../../tokens/colors";
import { semanticSpacing } from "../../tokens/spacing";
import { textStyles } from "../../tokens/typography";
import { semanticRadius } from "../../tokens/radius";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type BadgeVariant = "default" | "success" | "warning" | "error" | "info";
export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Visual variant */
  variant?: BadgeVariant;
  /** Size preset */
  size?: BadgeSize;
}

/* -------------------------------------------------------------------------- */
/*  Variant styles                                                            */
/* -------------------------------------------------------------------------- */

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  default: {
    backgroundColor: semanticColors.surface.elevated,
    color: semanticColors.text.secondary,
    border: `1px solid ${semanticColors.border.subtle}`,
  },
  success: {
    backgroundColor: semanticColors.feedback.successBg,
    color: semanticColors.feedback.success,
    border: `1px solid ${semanticColors.feedback.successBorder}`,
  },
  warning: {
    backgroundColor: semanticColors.feedback.warningBg,
    color: semanticColors.feedback.warning,
    border: `1px solid ${semanticColors.feedback.warningBorder}`,
  },
  error: {
    backgroundColor: semanticColors.feedback.errorBg,
    color: semanticColors.feedback.error,
    border: `1px solid ${semanticColors.feedback.errorBorder}`,
  },
  info: {
    backgroundColor: semanticColors.feedback.infoBg,
    color: semanticColors.feedback.info,
    border: `1px solid ${semanticColors.feedback.infoBorder}`,
  },
};

const sizeStyles: Record<BadgeSize, React.CSSProperties> = {
  sm: {
    padding: `1px ${semanticSpacing.inset.xs}`,
    fontSize: textStyles.caption.fontSize,
    lineHeight: textStyles.caption.lineHeight,
    letterSpacing: textStyles.caption.letterSpacing,
  },
  md: {
    padding: `2px ${semanticSpacing.inset.sm}`,
    fontSize: textStyles.small.fontSize,
    lineHeight: textStyles.small.lineHeight,
    letterSpacing: textStyles.small.letterSpacing,
  },
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Badge = forwardRef<ElementRef<"span">, BadgeProps>(
  (
    {
      variant = "default",
      size = "sm",
      children,
      style,
      ...props
    },
    ref
  ) => {
    const baseStyle: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      borderRadius: semanticRadius.pill,
      fontWeight: textStyles.label.fontWeight,
      fontFamily: textStyles.label.fontFamily,
      textTransform: textStyles.label.textTransform,
      whiteSpace: "nowrap",
      userSelect: "none",
      ...variantStyles[variant],
      ...sizeStyles[size],
      ...style,
    };

    return (
      <span ref={ref} style={baseStyle} {...props}>
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";