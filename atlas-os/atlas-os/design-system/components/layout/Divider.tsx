/**
 * Atlas OS — Divider Layout Primitive
 *
 * A visual separator for grouping content sections.
 * All visual properties reference design tokens — no hardcoded values.
 *
 * Features:
 *   - Horizontal (default) or vertical orientation
 *   - Optional label text for section dividers
 *   - Subtle/emphasized visual weight
 *   - Spacing above and below via the spacing scale
 */

"use client";

import { forwardRef, type HTMLAttributes, type ElementRef, type ReactNode } from "react";
import { semanticColors } from "../../tokens/colors";
import { semanticSpacing } from "../../tokens/spacing";
import { textStyles } from "../../tokens/typography";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type DividerOrientation = "horizontal" | "vertical";
export type DividerWeight = "subtle" | "default";

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  /** Orientation */
  orientation?: DividerOrientation;
  /** Visual weight */
  weight?: DividerWeight;
  /** Optional label text (horizontal only) */
  label?: ReactNode;
  /** Spacing above the divider */
  spacingTop?: keyof typeof semanticSpacing.stack;
  /** Spacing below the divider */
  spacingBottom?: keyof typeof semanticSpacing.stack;
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Divider = forwardRef<ElementRef<"hr">, DividerProps>(
  (
    {
      orientation = "horizontal",
      weight = "default",
      label,
      spacingTop = "md",
      spacingBottom = "md",
      style,
      ...props
    },
    ref
  ) => {
    const isHorizontal = orientation === "horizontal";
    const borderColor =
      weight === "subtle"
        ? semanticColors.border.faint
        : semanticColors.border.subtle;

    /* ---- Plain horizontal rule ---- */
    if (isHorizontal && !label) {
      const hrStyle: React.CSSProperties = {
        width: "100%",
        height: "0",
        border: "none",
        borderTop: `1px solid ${borderColor}`,
        margin: `${semanticSpacing.stack[spacingTop]} 0 ${semanticSpacing.stack[spacingBottom]} 0`,
        ...style,
      };

      return (
        <hr
          ref={ref}
          role="separator"
          aria-orientation="horizontal"
          style={hrStyle}
          {...props}
        />
      );
    }

    /* ---- Vertical divider ---- */
    if (!isHorizontal) {
      const verticalStyle: React.CSSProperties = {
        width: "0",
        height: "100%",
        border: "none",
        borderLeft: `1px solid ${borderColor}`,
        margin: `0 ${semanticSpacing.inline.md}`,
        alignSelf: "stretch",
        ...style,
      };

      return (
        <div
          ref={ref as React.Ref<HTMLDivElement>}
          role="separator"
          aria-orientation="vertical"
          style={verticalStyle}
          {...(props as HTMLAttributes<HTMLDivElement>)}
        />
      );
    }

    /* ---- Horizontal with label ---- */
    const containerStyle: React.CSSProperties = {
      display: "flex",
      alignItems: "center",
      gap: semanticSpacing.inline.md,
      width: "100%",
      margin: `${semanticSpacing.stack[spacingTop]} 0 ${semanticSpacing.stack[spacingBottom]} 0`,
      ...style,
    };

    const lineStyle: React.CSSProperties = {
      flex: 1,
      height: "0",
      border: "none",
      borderTop: `1px solid ${borderColor}`,
    };

    const labelStyle: React.CSSProperties = {
      color: semanticColors.text.tertiary,
      fontSize: textStyles.small.fontSize,
      fontWeight: textStyles.small.fontWeight,
      lineHeight: textStyles.small.lineHeight,
      letterSpacing: textStyles.small.letterSpacing,
      textTransform: "uppercase",
      whiteSpace: "nowrap",
      userSelect: "none",
      flexShrink: 0,
    };

    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        role="separator"
        aria-orientation="horizontal"
        style={containerStyle}
        {...(props as HTMLAttributes<HTMLDivElement>)}
      >
        <div style={lineStyle} aria-hidden="true" />
        {label && <span style={labelStyle}>{label}</span>}
        <div style={lineStyle} aria-hidden="true" />
      </div>
    );
  }
);

Divider.displayName = "Divider";