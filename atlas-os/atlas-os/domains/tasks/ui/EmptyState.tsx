/**
 * Atlas OS — EmptyState Component
 */

import type { ReactNode } from "react";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticRadius } from "@/design-system/tokens/radius";

interface EmptyStateProps {
  message?: string;
  action?: ReactNode;
  hasFilters?: boolean;
}

export function EmptyState({ message, action, hasFilters = false }: EmptyStateProps) {
  return (
    <div
      role="status"
      style={{
        padding: "32px 16px",
        textAlign: "center",
        border: `1px dashed ${semanticColors.border.faint}`,
        borderRadius: semanticRadius.default,
      }}
    >
      <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.disabled, margin: 0 }}>
        {message ?? (hasFilters ? "No matching tasks" : "No tasks yet")}
      </p>
      {action && <div style={{ marginTop: "12px" }}>{action}</div>}
    </div>
  );
}