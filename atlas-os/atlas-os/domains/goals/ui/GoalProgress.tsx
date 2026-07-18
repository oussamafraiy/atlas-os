/**
 * Atlas OS — GoalProgress
 *
 * Displays a goal's progress as a ProgressBar with optional percentage.
 * Maps confidence level to visual variant.
 *
 * Usage:
 *   <GoalProgress progress={75} confidence={0.8} />
 */

"use client";

import type { ProgressVariant } from "@/design-system/components/primitives/ProgressBar";
import { ProgressBar } from "@/design-system/components/primitives/ProgressBar";

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

interface GoalProgressProps {
  /** Progress percentage (0–100) */
  progress: number;
  /** Confidence level (0–1) — affects the bar variant */
  confidence?: number;
  /** Whether to show the percentage text */
  showValue?: boolean;
  /** Size of the progress bar */
  size?: "sm" | "md" | "lg";
  /** Optional label text */
  label?: string;
}

/**
 * Map confidence to a ProgressBar variant.
 *   - High confidence (≥0.8) → success (green)
 *   - Medium confidence (≥0.5) → default (blue)
 *   - Low confidence (<0.5) → warning (orange)
 *   - Zero / very low → error (red)
 */
function getVariant(confidence: number): ProgressVariant {
  if (confidence >= 0.8) return "success";
  if (confidence >= 0.5) return "default";
  if (confidence >= 0.2) return "warning";
  return "error";
}

export function GoalProgress({
  progress,
  confidence = 1,
  showValue = true,
  size = "md",
  label,
}: GoalProgressProps) {
  const variant = getVariant(confidence);

  return (
    <ProgressBar
      value={Math.max(0, Math.min(100, Math.round(progress)))}
      variant={variant}
      size={size}
      showValue={showValue}
      label={label}
    />
  );
}