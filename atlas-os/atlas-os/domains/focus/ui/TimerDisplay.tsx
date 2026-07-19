"use client";

import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";

interface TimerDisplayProps {
  elapsedSeconds: number;
  plannedMinutes: number;
}

function fmtTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TimerDisplay({ elapsedSeconds, plannedMinutes }: TimerDisplayProps) {
  const plannedSeconds = plannedMinutes * 60;
  const progress = plannedSeconds > 0 ? Math.min(elapsedSeconds / plannedSeconds, 1) : 0;
  const isOver = elapsedSeconds >= plannedSeconds;

  return (
    <div style={{ textAlign: "center", padding: "32px 0" }}>
      <div style={{ position: "relative", display: "inline-block" }}>
        <svg width="200" height="200" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="88" fill="none" stroke={semanticColors.border.faint} strokeWidth="8" />
          <circle
            cx="100" cy="100" r="88"
            fill="none"
            stroke={isOver ? semanticColors.feedback.error : semanticColors.interactive.primary}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 88 * progress} ${2 * Math.PI * 88 * (1 - progress)}`}
            strokeDashoffset={2 * Math.PI * 88 * 0.25}
            transform="rotate(-90 100 100)"
            style={{ transition: "stroke-dasharray 0.3s ease" }}
          />
        </svg>
        <div style={{
          position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        }}>
          <span style={{
            ...textStyles.largeTitle as React.CSSProperties, color: isOver ? semanticColors.feedback.error : semanticColors.text.primary,
            fontFamily: "monospace", fontSize: "48px",
          }}>
            {fmtTime(elapsedSeconds)}
          </span>
        </div>
      </div>
      <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginTop: "8px" }}>
        Planned: {plannedMinutes}m · {Math.round(progress * 100)}%
      </p>
    </div>
  );
}
