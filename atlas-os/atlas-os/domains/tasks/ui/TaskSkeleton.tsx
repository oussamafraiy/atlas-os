/**
 * Atlas OS — TaskSkeleton Component
 *
 * Loading placeholder for task cards.
 */

import { semanticColors } from "@/design-system/tokens/colors";
import { semanticRadius } from "@/design-system/tokens/radius";
import { animationPresets } from "@/design-system/tokens/animation";

export function TaskSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading task"
      style={{
        width: "100%",
        padding: "16px",
        borderRadius: semanticRadius.default,
        backgroundColor: semanticColors.surface.card,
        border: `1px solid ${semanticColors.border.faint}`,
      }}
    >
      <div
        style={{
          height: "14px",
          width: "70%",
          backgroundColor: semanticColors.skeleton,
          borderRadius: "4px",
          marginBottom: "10px",
          animation: `shimmer 1.5s ${animationPresets.feedback.easing} infinite`,
        }}
      />
      <div
        style={{
          height: "10px",
          width: "90%",
          backgroundColor: semanticColors.skeleton,
          borderRadius: "4px",
          marginBottom: "12px",
          animation: `shimmer 1.5s ${animationPresets.feedback.easing} infinite`,
        }}
      />
      <div
        style={{
          height: "10px",
          width: "40%",
          backgroundColor: semanticColors.skeleton,
          borderRadius: "4px",
          animation: `shimmer 1.5s ${animationPresets.feedback.easing} infinite`,
        }}
      />
      <style>{`@keyframes shimmer { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
    </div>
  );
}