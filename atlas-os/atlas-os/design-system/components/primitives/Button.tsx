/**
 * Atlas OS — Button Primitive
 *
 * Accessible, reusable button with semantic variant support.
 * All visual properties reference design tokens — no hardcoded values.
 *
 * Variants:
 *   - primary   → Accent blue background, white text (primary action)
 *   - secondary → Subtle background, default text (secondary action)
 *   - ghost     → No background, appears inline (tertiary action)
 *   - danger    → Red accent for destructive actions
 *
 * Sizes: sm, md, lg
 */

"use client";

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ElementRef,
} from "react";

import { semanticColors } from "../../tokens/colors";
import { semanticSpacing } from "../../tokens/spacing";
import { textStyles } from "../../tokens/typography";
import { semanticRadius } from "../../tokens/radius";
import { semanticShadows } from "../../tokens/shadows";
import { animationPresets } from "../../tokens/animation";

/* -------------------------------------------------------------------------- */
/*  Variant & Size types                                                      */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual variant */
  variant?: ButtonVariant;
  /** Size preset */
  size?: ButtonSize;
  /** Loading state — disables and shows a spinner */
  loading?: boolean;
  /** Full-width button */
  fullWidth?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Style helpers                                                             */
/* -------------------------------------------------------------------------- */

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: semanticColors.interactive.primary,
    color: semanticColors.text.onAccent,
    border: `1px solid transparent`,
  },
  secondary: {
    backgroundColor: semanticColors.surface.card,
    color: semanticColors.text.primary,
    border: `1px solid ${semanticColors.border.default}`,
  },
  ghost: {
    backgroundColor: "transparent",
    color: semanticColors.text.primary,
    border: "1px solid transparent",
  },
  danger: {
    backgroundColor: semanticColors.interactive.danger,
    color: semanticColors.text.onAccent,
    border: `1px solid transparent`,
  },
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    padding: `${semanticSpacing.inset.xs} ${semanticSpacing.inset.sm}`,
    fontSize: textStyles.small.fontSize,
    lineHeight: textStyles.small.lineHeight,
    fontWeight: textStyles.small.fontWeight,
    gap: semanticSpacing.inline.xs,
  },
  md: {
    padding: `${semanticSpacing.inset.sm} ${semanticSpacing.inset.md}`,
    fontSize: textStyles.callout.fontSize,
    lineHeight: textStyles.callout.lineHeight,
    fontWeight: textStyles.label.fontWeight,
    gap: semanticSpacing.inline.sm,
  },
  lg: {
    padding: `${semanticSpacing.inset.md} ${semanticSpacing.inset.lg}`,
    fontSize: textStyles.body.fontSize,
    lineHeight: textStyles.body.lineHeight,
    fontWeight: textStyles.label.fontWeight,
    gap: semanticSpacing.inline.sm,
  },
};

/* -------------------------------------------------------------------------- */
/*  Hover / active / focus state overrides (via className or inline)          */
/* -------------------------------------------------------------------------- */

function getHoverStyle(variant: ButtonVariant): React.CSSProperties {
  switch (variant) {
    case "primary":
      return { backgroundColor: semanticColors.interactive.primaryHover };
    case "secondary":
      return { backgroundColor: semanticColors.surface.hover };
    case "ghost":
      return { backgroundColor: semanticColors.surface.hover };
    case "danger":
      return { backgroundColor: semanticColors.interactive.dangerHover };
  }
}

function getActiveStyle(variant: ButtonVariant): React.CSSProperties {
  switch (variant) {
    case "primary":
      return { backgroundColor: semanticColors.interactive.primaryActive };
    case "secondary":
      return { borderColor: semanticColors.interactive.primary };
    case "ghost":
      return { backgroundColor: semanticColors.surface.elevated };
    case "danger":
      return { opacity: 0.9 };
  }
}

function getDisabledStyle(variant: ButtonVariant): React.CSSProperties {
  if (variant === "ghost") {
    return { opacity: 0.4, cursor: "not-allowed" };
  }
  return { opacity: 0.5, cursor: "not-allowed" };
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Button = forwardRef<ElementRef<"button">, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      fullWidth = false,
      disabled,
      children,
      style,
      onMouseEnter,
      onMouseLeave,
      onMouseDown,
      onMouseUp,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const baseStyle: React.CSSProperties = {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: semanticRadius.button,
      cursor: isDisabled ? "not-allowed" : "pointer",
      userSelect: "none",
      whiteSpace: "nowrap",
      textDecoration: "none",
      transition: `all ${animationPresets.feedback.duration} ${animationPresets.feedback.easing}`,
      outline: "none",
      width: fullWidth ? "100%" : undefined,
      fontFamily: textStyles.label.fontFamily,
      letterSpacing: textStyles.label.letterSpacing,
      textTransform: textStyles.label.textTransform,
      ...variantStyles[variant],
      ...sizeStyles[size],
      ...(isDisabled ? getDisabledStyle(variant) : {}),
      ...style,
    };

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={loading}
        style={baseStyle}
        onMouseEnter={(e) => {
          if (!isDisabled) {
            Object.assign(e.currentTarget.style, getHoverStyle(variant));
          }
          onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          if (!isDisabled) {
            Object.assign(e.currentTarget.style, variantStyles[variant]);
          }
          onMouseLeave?.(e);
        }}
        onMouseDown={(e) => {
          if (!isDisabled) {
            Object.assign(e.currentTarget.style, getActiveStyle(variant));
          }
          onMouseDown?.(e);
        }}
        onMouseUp={(e) => {
          if (!isDisabled) {
            Object.assign(e.currentTarget.style, getHoverStyle(variant));
          }
          onMouseUp?.(e);
        }}
        {...props}
      >
        {loading && <LoadingSpinner />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

/* -------------------------------------------------------------------------- */
/*  Loading spinner                                                           */
/* -------------------------------------------------------------------------- */

function LoadingSpinner() {
  const spinnerStyle: React.CSSProperties = {
    width: "14px",
    height: "14px",
    border: "2px solid currentColor",
    borderTopColor: "transparent",
    borderRadius: "50%",
    animation: "atlas-spinner 0.6s linear infinite",
    flexShrink: 0,
  };

  return (
    <>
      <style>{`@keyframes atlas-spinner { to { transform: rotate(360deg); } }`}</style>
      <span
        role="status"
        aria-label="Loading"
        style={spinnerStyle}
      />
    </>
  );
}