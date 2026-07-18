/**
 * Atlas OS — ProgressBar Primitive
 *
 * Visual indicator for task completion, loading progress, or goal attainment.
 * All visual properties reference design tokens — no hardcoded values.
 *
 * Features:
 *   - Determinate (percentage) and indeterminate (loading) modes
 *   - Optional label and value display
 *   - Accessible via ARIA progressbar role
 *   - Variants for different contexts (default, success, warning, error)
 */

"use client";

import { forwardRef, type HTMLAttributes, type ElementRef } from "react";

import { semanticColors } from "../../tokens/colors";
import { semanticSpacing } from "../../tokens/spacing";
import { textStyles } from "../../tokens/typography";
import { radius } from "../../tokens/radius";
import { duration, easing } from "../../tokens/animation";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type ProgressVariant = "default" | "success" | "warning" | "error";

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Current progress value (0–100). Omit or set to undefined for indeterminate. */
  value?: number;
  /** Visual variant */
  variant?: ProgressVariant;
  /** Label text shown above the bar */
  label?: string;
  /** Show percentage text next to the bar */
  showValue?: boolean;
  /** Height preset */
  size?: "sm" | "md" | "lg";
}

/* -------------------------------------------------------------------------- */
/*  Variant styles                                                            */
/* -------------------------------------------------------------------------- */

const trackVariantStyles: Record<ProgressVariant, React.CSSProperties> = {
  default: { backgroundColor: semanticColors.surface.elevated },
  success: { backgroundColor: semanticColors.feedback.successBg },
  warning: { backgroundColor: semanticColors.feedback.warningBg },
  error: { backgroundColor: semanticColors.feedback.errorBg },
};

const fillVariantStyles: Record<ProgressVariant, React.CSSProperties> = {
  default: { backgroundColor: semanticColors.interactive.primary },
  success: { backgroundColor: semanticColors.feedback.success },
  warning: { backgroundColor: semanticColors.feedback.warning },
  error: { backgroundColor: semanticColors.feedback.error },
};

const sizeStyles: Record<string, { height: string; borderRadius: string }> = {
  sm: { height: "4px", borderRadius: radius.micro },
  md: { height: "6px", borderRadius: radius.xs },
  lg: { height: "8px", borderRadius: radius.sm },
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const ProgressBar = forwardRef<ElementRef<"div">, ProgressBarProps>(
  (
    {
      value,
      variant = "default",
      label,
      showValue = false,
      size = "md",
      style,
      ...props
    },
    ref
  ) => {
    const isIndeterminate = value === undefined;
    const clampedValue = value !== undefined ? Math.max(0, Math.min(100, value)) : 0;

    /* ---- Wrapper ---- */
    const wrapperStyle: React.CSSProperties = {
      display: "flex",
      flexDirection: "column",
      gap: semanticSpacing.stack.xs,
      width: "100%",
      ...style,
    };

    /* ---- Label row ---- */
    const labelRowStyle: React.CSSProperties = {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    };

    const labelStyle: React.CSSProperties = {
      color: semanticColors.text.secondary,
      fontSize: textStyles.small.fontSize,
      lineHeight: textStyles.small.lineHeight,
      fontWeight: textStyles.small.fontWeight,
      margin: 0,
    };

    const valueStyle: React.CSSProperties = {
      color: semanticColors.text.tertiary,
      fontSize: textStyles.small.fontSize,
      lineHeight: textStyles.small.lineHeight,
      fontWeight: textStyles.small.fontWeight,
      fontVariantNumeric: "tabular-nums",
      margin: 0,
    };

    /* ---- Track ---- */
    const trackStyle: React.CSSProperties = {
      width: "100%",
      overflow: "hidden",
      ...trackVariantStyles[variant],
      ...sizeStyles[size],
    };

    /* ---- Fill ---- */
    const fillStyle: React.CSSProperties = {
      height: "100%",
      borderRadius: "inherit",
      transition: `width ${duration.slow} ${easing.default}`,
      ...fillVariantStyles[variant],
      ...(isIndeterminate
        ? {
            width: "40%",
            animation: "atlas-progress-indeterminate 1.4s ease-in-out infinite",
          }
        : { width: `${clampedValue}%` }),
    };

    return (
      <div ref={ref} style={wrapperStyle} {...props}>
        {/* Label + value row */}
        {(label || showValue) && (
          <div style={labelRowStyle}>
            {label && <p style={labelStyle}>{label}</p>}
            {showValue && !isIndeterminate && (
              <p style={valueStyle}>{Math.round(clampedValue)}%</p>
            )}
          </div>
        )}

        {/* Track */}
        <div
          role="progressbar"
          aria-valuenow={isIndeterminate ? undefined : clampedValue}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label || "Progress"}
          style={trackStyle}
        >
          <div style={fillStyle} />
        </div>

        {/* Indeterminate keyframes */}
        {isIndeterminate && (
          <style>{`@keyframes atlas-progress-indeterminate {
  0% { transform: translateX(-100%); }
  50% { transform: translateX(150%); }
  100% { transform: translateX(350%); }
}`}</style>
        )}
      </div>
    );
  }
);

ProgressBar.displayName = "ProgressBar";