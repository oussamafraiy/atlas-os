/**
 * Atlas OS — Input Primitive
 *
 * Accessible text input with support for labels, errors, icons, and descriptions.
 * All visual properties reference design tokens — no hardcoded values.
 *
 * Features:
 *   - Forwarded ref for form library integration
 *   - Error state with message
 *   - Left/right icon slots
 *   - Description text
 *   - Accessible label association
 */

"use client";

import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ElementRef,
  type ReactNode,
} from "react";

import { semanticColors } from "../../tokens/colors";
import { semanticSpacing } from "../../tokens/spacing";
import { textStyles } from "../../tokens/typography";
import { semanticRadius } from "../../tokens/radius";
import { animationPresets } from "../../tokens/animation";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type InputSize = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Size preset */
  size?: InputSize;
  /** Label text (auto-linked via htmlFor/id) */
  label?: string;
  /** Error message — shows below input */
  error?: string;
  /** Description text — shows below input */
  description?: string;
  /** Icon/component on the left side */
  leftIcon?: ReactNode;
  /** Icon/component on the right side */
  rightIcon?: ReactNode;
  /** Full-width input */
  fullWidth?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Size styles                                                               */
/* -------------------------------------------------------------------------- */

const sizeStyles: Record<InputSize, React.CSSProperties> = {
  sm: {
    padding: `${semanticSpacing.inset.xs} ${semanticSpacing.inset.sm}`,
    fontSize: textStyles.small.fontSize,
    lineHeight: textStyles.small.lineHeight,
    gap: semanticSpacing.inline.xs,
  },
  md: {
    padding: `${semanticSpacing.inset.sm} ${semanticSpacing.inset.md}`,
    fontSize: textStyles.callout.fontSize,
    lineHeight: textStyles.callout.lineHeight,
    gap: semanticSpacing.inline.sm,
  },
  lg: {
    padding: `${semanticSpacing.inset.md} ${semanticSpacing.inset.md}`,
    fontSize: textStyles.body.fontSize,
    lineHeight: textStyles.body.lineHeight,
    gap: semanticSpacing.inline.sm,
  },
};

const iconSizeStyles: Record<InputSize, { width: string; height: string }> = {
  sm: { width: "14px", height: "14px" },
  md: { width: "16px", height: "16px" },
  lg: { width: "18px", height: "18px" },
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Input = forwardRef<ElementRef<"input">, InputProps>(
  (
    {
      size = "md",
      label,
      error,
      description,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      id: externalId,
      style,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = externalId || generatedId;
    const errorId = error ? `${inputId}-error` : undefined;
    const descriptionId = description ? `${inputId}-desc` : undefined;

    const hasError = Boolean(error);

    /* ---- Wrapper style ---- */
    const wrapperStyle: React.CSSProperties = {
      display: "flex",
      flexDirection: "column",
      gap: semanticSpacing.stack.xs,
      width: fullWidth ? "100%" : undefined,
    };

    /* ---- Label style ---- */
    const labelStyle: React.CSSProperties = {
      color: semanticColors.text.primary,
      fontSize: textStyles.small.fontSize,
      fontWeight: textStyles.small.fontWeight + 100, // ~500
      lineHeight: textStyles.small.lineHeight,
      letterSpacing: textStyles.small.letterSpacing,
    };

    /* ---- Input container ---- */
    const inputContainerStyle: React.CSSProperties = {
      display: "flex",
      alignItems: "center",
      backgroundColor: semanticColors.surface.card,
      border: `1px solid ${
        hasError ? semanticColors.feedback.errorBorder : semanticColors.border.default
      }`,
      borderRadius: semanticRadius.input,
      transition: `all ${animationPresets.feedback.duration} ${animationPresets.feedback.easing}`,
      ...sizeStyles[size],
    };

    /* ---- Input element ---- */
    const inputStyle: React.CSSProperties = {
      flex: 1,
      background: "transparent",
      border: "none",
      outline: "none",
      color: semanticColors.text.primary,
      fontSize: "inherit",
      lineHeight: "inherit",
      fontFamily: textStyles.body.fontFamily,
      width: "100%",
      padding: 0,
    };

    /* ---- Icon common style ---- */
    const iconStyle: React.CSSProperties = {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: semanticColors.text.tertiary,
      flexShrink: 0,
      ...iconSizeStyles[size],
    };

    /* ---- Error / description text ---- */
    const helperTextStyle: React.CSSProperties = {
      fontSize: textStyles.small.fontSize,
      lineHeight: textStyles.small.lineHeight,
      margin: 0,
    };

    return (
      <div style={wrapperStyle}>
        {/* Label */}
        {label && (
          <label htmlFor={inputId} style={labelStyle}>
            {label}
          </label>
        )}

        {/* Input container */}
        <div style={inputContainerStyle}>
          {leftIcon && <span style={iconStyle}>{leftIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            aria-invalid={hasError}
            aria-describedby={
              [errorId, descriptionId].filter(Boolean).join(" ") || undefined
            }
            style={inputStyle}
            {...props}
          />
          {rightIcon && <span style={iconStyle}>{rightIcon}</span>}
        </div>

        {/* Error message */}
        {error && (
          <p id={errorId} role="alert" style={{ ...helperTextStyle, color: semanticColors.feedback.error }}>
            {error}
          </p>
        )}

        {/* Description */}
        {description && !error && (
          <p id={descriptionId} style={{ ...helperTextStyle, color: semanticColors.text.tertiary }}>
            {description}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";