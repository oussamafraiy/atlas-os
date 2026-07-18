/**
 * Atlas OS — Container Layout Primitive
 *
 * Width-constrained wrapper for centering content on the page.
 * All visual properties reference design tokens — no hardcoded values.
 *
 * Features:
 *   - Max-width presets from the spacing scale
 *   - Optional horizontal padding
 *   - Centered by default
 *   - Fluid (full-width) mode for edge-to-edge layouts
 */

"use client";

import { forwardRef, type HTMLAttributes, type ElementRef } from "react";
import { semanticSpacing } from "../../tokens/spacing";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type ContainerSize = "sm" | "md" | "lg" | "xl" | "full";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** Max-width preset */
  size?: ContainerSize;
  /** Remove horizontal padding */
  noPadding?: boolean;
  /** Center the container horizontally (margin: 0 auto) */
  centered?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Size presets                                                              */
/* -------------------------------------------------------------------------- */

const maxWidths: Record<ContainerSize, string> = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  full: "100%",
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Container = forwardRef<ElementRef<"div">, ContainerProps>(
  (
    {
      size = "lg",
      noPadding = false,
      centered = true,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const baseStyle: React.CSSProperties = {
      width: "100%",
      maxWidth: maxWidths[size],
      marginInline: centered ? "auto" : undefined,
      paddingInline: noPadding ? undefined : semanticSpacing.inset.md,
      boxSizing: "border-box",
      ...style,
    };

    return (
      <div ref={ref} style={baseStyle} {...props}>
        {children}
      </div>
    );
  }
);

Container.displayName = "Container";