"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { Card, type CardProps } from "./Card";
import { semanticColors } from "../../tokens/colors";

/* -------------------------------------------------------------------------- */
/*  LinkedCard                                                                */
/* -------------------------------------------------------------------------- */

export interface LinkedCardProps extends Omit<CardProps, "clickable"> {
  /** Destination route for the card. Renders as a Next.js <Link>. */
  href: string;
  children: ReactNode;
}

/**
 * Card wrapped in a Next.js <Link>, used for entities that navigate to a
 * detail route. Encapsulates the outlined + clickable + hover-border pattern
 * shared by every entity list card (Goal, Knowledge, Skill, Event, Review,
 * Session).
 */
export function LinkedCard({ href, children, style, ...props }: LinkedCardProps) {
  return (
    <Link href={href} style={{ textDecoration: "none", display: "flex" }}>
      <Card
        variant="outlined"
        clickable
        style={{ width: "100%", cursor: "pointer", ...style }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.borderColor =
            semanticColors.interactive.primary;
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.borderColor =
            semanticColors.border.subtle;
        }}
        {...props}
      >
        {children}
      </Card>
    </Link>
  );
}
