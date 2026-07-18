/**
 * Atlas OS — Stack Layout Primitive
 *
 * Flexbox column/row layout with consistent spacing from design tokens.
 * The fundamental building block for vertical and horizontal layouts.
 *
 * Features:
 *   - Vertical (column) or horizontal (row) orientation
 *   - Spacing from semantic spacing tokens
 *   - Responsive via breakpoint overrides
 *   - Stretch, center, start, end alignment
 *   - Dividers between children
 */

"use client";

import { forwardRef, type HTMLAttributes, type ElementRef, type ReactNode } from "react";
import { semanticSpacing } from "../../tokens/spacing";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type StackOrientation = "vertical" | "horizontal";
export type StackSpacing = keyof typeof semanticSpacing.stack;
export type StackAlignment = "start" | "center" | "end" | "stretch";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  /** Orientation */
  orientation?: StackOrientation;
  /** Gap between children — references semanticSpacing.stack */
  spacing?: StackSpacing;
  /** Cross-axis alignment */
  align?: StackAlignment;
  /** Whether to stretch children to fill the cross-axis */
  stretch?: boolean;
  /** Show a divider between each child */
  dividers?: boolean;
  /** Wrap children when they overflow */
  wrap?: boolean;
  /** Inline (shrink to fit content) instead of block */
  inline?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Stack = forwardRef<ElementRef<"div">, StackProps>(
  (
    {
      orientation = "vertical",
      spacing = "md",
      align = "stretch",
      stretch = true,
      dividers = false,
      wrap = false,
      inline = false,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const isVertical = orientation === "vertical";
    const gap = semanticSpacing.stack[spacing];

    const baseStyle: React.CSSProperties = {
      display: inline ? "inline-flex" : "flex",
      flexDirection: isVertical ? "column" : "row",
      gap,
      alignItems:
        align === "stretch"
          ? isVertical ? "stretch" : "stretch"
          : align === "start"
            ? "flex-start"
            : align === "end"
              ? "flex-end"
              : "center",
      flexWrap: wrap ? "wrap" : "nowrap",
      width: inline ? undefined : "100%",
      ...style,
    };

    if (!dividers) {
      return (
        <div ref={ref} style={baseStyle} {...props}>
          {children}
        </div>
      );
    }

    /* ---- With dividers ---- */
    const childrenArray = Array.isArray(children) ? children : [children];
    const dividerStyle: React.CSSProperties = {
      flexShrink: 0,
      alignSelf: "stretch",
      background: "var(--border-subtle, rgba(255,255,255,0.08))",
      ...(isVertical
        ? { width: "100%", height: "1px" }
        : { width: "1px", height: "auto" }),
    };

    return (
      <div ref={ref} style={baseStyle} {...props}>
        {childrenArray.map((child, index) => (
          <div key={index} style={{ display: "contents" }}>
            {index > 0 && <div style={dividerStyle} aria-hidden="true" />}
            {child}
          </div>
        ))}
      </div>
    );
  }
);

Stack.displayName = "Stack";

/* -------------------------------------------------------------------------- */
/*  Stack.Item — for explicit sizing within a stack                           */
/* -------------------------------------------------------------------------- */

export interface StackItemProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Flex grow factor */
  grow?: number;
  /** Flex shrink factor */
  shrink?: number;
}

export const StackItem = forwardRef<ElementRef<"div">, StackItemProps>(
  ({ children, grow, shrink, style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        style={{
          flex: `${grow ?? 0} ${shrink ?? 1} auto`,
          minWidth: 0,
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

StackItem.displayName = "Stack.Item";