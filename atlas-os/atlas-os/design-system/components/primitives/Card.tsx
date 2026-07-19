/**
 * Atlas OS — Card Primitive
 *
 * Container component for grouping related content.
 * All visual properties reference design tokens — no hardcoded values.
 *
 * Variants:
 *   - default → Subtle surface background, no border
 *   - outlined → Surface background with border
 *   - elevated → Surface background with shadow
 *
 * Usage:
 *   <Card>
 *     <Card.Header>Title</Card.Header>
 *     <Card.Body>Content</Card.Body>
 *     <Card.Footer>Actions</Card.Footer>
 *   </Card>
 */

"use client";

import {
  forwardRef,
  type HTMLAttributes,
  type ElementRef,
  type ReactNode,
} from "react";

import { semanticColors } from "../../tokens/colors";
import { semanticSpacing } from "../../tokens/spacing";
import { textStyles } from "../../tokens/typography";
import { semanticRadius } from "../../tokens/radius";
import { semanticShadows } from "../../tokens/shadows";
import { animationPresets } from "../../tokens/animation";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type CardVariant = "default" | "outlined" | "elevated";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Visual variant */
  variant?: CardVariant;
  /** Remove padding for full-bleed content */
  noPadding?: boolean;
  /** Clickable card (adds hover effect) */
  clickable?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Variant styles                                                            */
/* -------------------------------------------------------------------------- */

const variantStyles: Record<CardVariant, React.CSSProperties> = {
  default: {
    backgroundColor: semanticColors.surface.card,
    border: "none",
    boxShadow: "none",
  },
  outlined: {
    backgroundColor: semanticColors.surface.card,
    border: `1px solid ${semanticColors.border.subtle}`,
    boxShadow: "none",
  },
  elevated: {
    backgroundColor: semanticColors.surface.card,
    border: "none",
    boxShadow: semanticShadows.card,
  },
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export const Card = forwardRef<ElementRef<"div">, CardProps>(
  (
    {
      variant = "default",
      noPadding = false,
      clickable = false,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const baseStyle: React.CSSProperties = {
      display: "flex",
      flexDirection: "column",
      borderRadius: semanticRadius.card,
      padding: noPadding ? undefined : semanticSpacing.inset.md,
      transition: `all ${animationPresets.feedback.duration} ${animationPresets.feedback.easing}`,
      cursor: clickable ? "pointer" : undefined,
      ...variantStyles[variant],
      ...style,
    };

    return (
      <div
        ref={ref}
        style={baseStyle}
        role={clickable ? "button" : undefined}
        tabIndex={clickable ? 0 : undefined}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = "Card";

/* -------------------------------------------------------------------------- */
/*  Card.Header                                                               */
/* -------------------------------------------------------------------------- */

interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

const CardHeader = forwardRef<ElementRef<"div">, CardHeaderProps>(
  ({ children, style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: semanticSpacing.stack.sm,
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardHeader.displayName = "Card.Header";

/* -------------------------------------------------------------------------- */
/*  Card.Body                                                                 */
/* -------------------------------------------------------------------------- */

interface CardBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

const CardBody = forwardRef<ElementRef<"div">, CardBodyProps>(
  ({ children, style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        style={{
          flex: 1,
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardBody.displayName = "Card.Body";

/* -------------------------------------------------------------------------- */
/*  Card.Footer                                                               */
/* -------------------------------------------------------------------------- */

interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

const CardFooter = forwardRef<ElementRef<"div">, CardFooterProps>(
  ({ children, style, ...props }, ref) => {
    return (
      <div
        ref={ref}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: semanticSpacing.inline.sm,
          marginTop: semanticSpacing.stack.sm,
          paddingTop: semanticSpacing.stack.sm,
          borderTop: `1px solid ${semanticColors.border.faint}`,
          ...style,
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardFooter.displayName = "Card.Footer";

/* -------------------------------------------------------------------------- */
/*  Card.Title                                                                */
/* -------------------------------------------------------------------------- */

interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  children: ReactNode;
}

const CardTitle = forwardRef<ElementRef<"h3">, CardTitleProps>(
  ({ children, style, ...props }, ref) => {
    return (
      <h3
        ref={ref}
        style={{
          margin: 0,
          color: semanticColors.text.primary,
          fontSize: textStyles.subhead.fontSize,
          fontWeight: textStyles.subhead.fontWeight,
          lineHeight: textStyles.subhead.lineHeight,
          ...style,
        }}
        {...props}
      >
        {children}
      </h3>
    );
  }
);

CardTitle.displayName = "Card.Title";

/* -------------------------------------------------------------------------- */
/*  Card.Description                                                          */
/* -------------------------------------------------------------------------- */

interface CardDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  children: ReactNode;
}

const CardDescription = forwardRef<ElementRef<"p">, CardDescriptionProps>(
  ({ children, style, ...props }, ref) => {
    return (
      <p
        ref={ref}
        style={{
          margin: 0,
          color: semanticColors.text.secondary,
          fontSize: textStyles.body.fontSize,
          lineHeight: textStyles.body.lineHeight,
          ...style,
        }}
        {...props}
      >
        {children}
      </p>
    );
  }
);

CardDescription.displayName = "Card.Description";

/* -------------------------------------------------------------------------- */
/*  Compound component attachment                                             */
/* -------------------------------------------------------------------------- */

export const CardCompound = Object.assign(Card, {
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
  Title: CardTitle,
  Description: CardDescription,
});

export { LinkedCard } from "./LinkedCard";
export type { LinkedCardProps } from "./LinkedCard";