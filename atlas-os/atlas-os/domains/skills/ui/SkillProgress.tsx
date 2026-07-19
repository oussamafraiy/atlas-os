"use client";

import { ProgressBar } from "@/design-system/components/primitives/ProgressBar";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticColors } from "@/design-system/tokens/colors";
import type { SkillLevel } from "../skill.types";

interface SkillProgressProps {
  progress: number;
  level?: SkillLevel;
  size?: "sm" | "md";
  label?: string;
}

const levelThresholds: Record<string, number> = {
  beginner: 25,
  intermediate: 50,
  advanced: 75,
  expert: 90,
  master: 100,
};

export function SkillProgress({ progress, level, size = "sm", label }: SkillProgressProps) {
  const variant = progress >= 80 ? "success" : progress >= 50 ? "warning" : "error";

  return (
    <div style={{ width: "100%" }}>
      {label && (
        <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginBottom: "4px", display: "block" }}>
          {label}
        </span>
      )}
      <ProgressBar value={progress} variant={variant} size={size} showValue />
      {level && (
        <div style={{ marginTop: "4px", display: "flex", gap: "4px", alignItems: "center" }}>
          {Object.entries(levelThresholds).map(([lvl, threshold]) => (
            <div
              key={lvl}
              style={{
                flex: 1, height: "3px", borderRadius: "2px",
                backgroundColor: progress >= threshold ? semanticColors.interactive.primary : semanticColors.border.faint,
                transition: "background 0.3s ease",
              }}
            />
          ))}
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginLeft: "4px" }}>
            {progress}%
          </span>
        </div>
      )}
    </div>
  );
}
