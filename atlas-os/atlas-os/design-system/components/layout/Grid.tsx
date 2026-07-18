/**
 * Atlas OS — Grid Layout Primitive
 *
 * CSS Grid layout with consistent spacing from design tokens.
 * Supports both explicit column counts and auto-fill/auto-fit patterns.
 *
 * Features:
 *   - Fixed column count or auto-fill responsive columns
 *   - Gap from semantic spacing tokens
 *   - Column/row span for explicit children
 *   - Responsive via min-column-width for auto-fill
 */

"use client";

import { forwardRef, type HTMLAttributes, type ElementRef, type ReactNode } from "react";
import { semanticSpacing } from "../../tokens/spacing";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type GridSpacing = keyof typeof semanticSpacing.stack;

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of columns (fixed). Omit for responsive auto-fill. */
  columns?: number;
  /** Minimum column width for auto-fill mode (e.g., "200px", "16rem") */
  minColumnWidth?: string;
  /** Gap between grid items */
  gap?: GridSpacing;
  /** Row gap (overrides gap for rows specifically) */
  rowGap?: GridSpacing;
  /** Column gap (overrides gap for columns specifically) */
  columnGap?: GridSpacing;
  /** Align items along the block (vertical) axis */
  align?: "start" | "center" | "end" | "stretch";
  /** Justify items along the inline (horizontal) axis */
  justify?: "start" | "center" | "end" | "stretch";
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Grid = forwardRef<ElementRef<"div">, GridProps>(
  (
    {
      columns,
      minColumnWidth,
      gap = "md",
      rowGap,
      columnGap,
      align = "stretch",
      justify = "stretch",
      children,
      style,
      ...props
    },
    ref
  ) => {
    /* ---- Grid template ---- */
    let gridTemplateColumns: string;

    if (columns) {
      gridTemplateColumns = `repeat(${columns}, 1fr)`;
    } else if (minColumnWidth) {
      gridTemplateColumns = `repeat(auto-fill, minmax(${minColumnWidth}, 1fr))`;
    } else {
      gridTemplateColumns = "repeat(1, 1fr)";
    }

    const baseStyle: React.CSSProperties = {
      display: "grid",
      gridTemplateColumns,
      gap: rowGap || columnGap ? undefined : semanticSpacing.stack[gap],
      rowGap: rowGap ? semanticSpacing.stack[rowGap] : undefined,
      columnGap: columnGap ? semanticSpacing.stack[columnGap] : undefined,
      alignItems:
        align === "stretch" ? "stretch" : align === "start" ? "flex-start" : align === "end" ? "flex-end" : "center",
      justifyItems:
        justify === "stretch" ? "stretch" : justify === "start" ? "flex-start" : justify === "end" ? "flex-end" : "center",
      width: "100%",
      ...style,
    };

    return (
      <div ref={ref} style={baseStyle} {...props}>
        {children}
      </div>
    );
  }
);

Grid.displayName = "Grid";

/* -------------------------------------------------------------------------- */
/*  Grid.Item — for explicit placement within a grid                          */
/* -------------------------------------------------------------------------- */

export interface GridItemProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Number of columns to span */
  colSpan?: number;
  /** Number of rows to span */
  rowSpan?: number;
  /** Column start position */
  colStart?: number;
  /** Row start position */
  rowStart?: number;
}

export const GridItem = forwardRef<ElementRef<"div">, GridItemProps>(
  ({ children, colSpan, rowSpan, colStart, rowStart, style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        style={{
          gridColumn: colSpan ? `span ${colSpan}` : colStart ? `${colStart} / span 1` : undefined,
          gridRow: rowSpan ? `span ${rowSpan}` : rowStart ? `${rowStart} / span 1` : undefined,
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

GridItem.displayName = "Grid.Item";

/* -------------------------------------------------------------------------- */
/*  Compound component attachment                                             */
/* -------------------------------------------------------------------------- */

export const GridCompound = Object.assign(Grid, {
  Item: GridItem,
});
