/**
 * Atlas OS — BulkActions Component
 *
 * Floating action bar for bulk operations on selected tasks.
 */

import type { TaskStatus, TaskPriority } from "../task.types";
import { Button } from "@/design-system/components/primitives/Button";
import { Stack } from "@/design-system/components/layout/Stack";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticShadows } from "@/design-system/tokens/shadows";
import { animationPresets } from "@/design-system/tokens/animation";

interface BulkActionsProps {
  selectedCount: number;
  onStatusChange: (status: TaskStatus) => void;
  onPriorityChange: (priority: TaskPriority) => void;
  onDelete: () => void;
  onClear: () => void;
}

export function BulkActions({
  selectedCount,
  onStatusChange,
  onPriorityChange,
  onDelete,
  onClear,
}: BulkActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div
      role="toolbar"
      aria-label={`${selectedCount} tasks selected`}
      style={{
        position: "sticky",
        bottom: "16px",
        width: "100%",
        backgroundColor: semanticColors.surface.elevated,
        border: `1px solid ${semanticColors.border.default}`,
        borderRadius: "10px",
        boxShadow: semanticShadows.popover,
        padding: "8px 16px",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        animation: `fadeIn ${animationPresets.enter.duration} ${animationPresets.enter.easing}`,
        zIndex: 10,
      }}
    >
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>

      <span style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 500, whiteSpace: "nowrap" }}>
        {selectedCount} selected
      </span>

      <div style={{ width: "1px", height: "20px", backgroundColor: semanticColors.border.faint }} />

      <Stack orientation="horizontal" spacing="sm" align="center">
        <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>Status:</span>
        <Button size="sm" variant="ghost" onClick={() => onStatusChange("todo")}>Todo</Button>
        <Button size="sm" variant="ghost" onClick={() => onStatusChange("doing")}>Doing</Button>
        <Button size="sm" variant="ghost" onClick={() => onStatusChange("done")}>Done</Button>
      </Stack>

      <div style={{ width: "1px", height: "20px", backgroundColor: semanticColors.border.faint }} />

      <Stack orientation="horizontal" spacing="sm" align="center">
        <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>Priority:</span>
        <Button size="sm" variant="ghost" onClick={() => onPriorityChange("high")}>High</Button>
        <Button size="sm" variant="ghost" onClick={() => onPriorityChange("medium")}>Med</Button>
        <Button size="sm" variant="ghost" onClick={() => onPriorityChange("low")}>Low</Button>
      </Stack>

      <div style={{ flex: 1 }} />

      <Button size="sm" variant="ghost" onClick={onClear}>Deselect</Button>
      <Button size="sm" variant="danger" onClick={onDelete}>Delete</Button>
    </div>
  );
}