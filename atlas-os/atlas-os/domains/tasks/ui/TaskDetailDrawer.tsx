/**
 * Atlas OS — TaskDetailDrawer
 *
 * Slide-in drawer for viewing and editing a single task.
 * Uses key prop for re-initialization when task changes.
 * Supports keyboard navigation (Escape to close).
 */

"use client";

import { useEffect, useCallback, useState } from "react";
import type { Task, TaskStatus, TaskPriority } from "../task.types";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticRadius } from "@/design-system/tokens/radius";
import { semanticShadows } from "@/design-system/tokens/shadows";
import { animationPresets } from "@/design-system/tokens/animation";

const statusOptions: TaskStatus[] = ["todo", "doing", "done"];
const priorityOptions: TaskPriority[] = ["low", "medium", "high"];

interface TaskDetailDrawerProps {
  task: Task | null;
  onClose: () => void;
  onUpdate?: (id: string, updates: Partial<Task>) => void;
  onDelete?: (id: string) => void;
}

export function TaskDetailDrawer({ task, onClose, onUpdate, onDelete }: TaskDetailDrawerProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? "medium");

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!task) return null;

  const handleSave = () => {
    onUpdate?.(task.id, { title, description: description || null, status, priority });
    onClose();
  };

  const handleDelete = () => {
    onDelete?.(task.id);
    onClose();
  };

  return (
    <>
      <div
        onClick={onClose}
        role="presentation"
        style={{
          position: "fixed", inset: 0, zIndex: 50,
          backgroundColor: semanticColors.overlay,
        }}
      />
      <div
        role="dialog"
        aria-label={`Edit task: ${task.title}`}
        aria-modal="true"
        style={{
          position: "fixed", top: 0, right: 0, bottom: 0,
          width: "400px", maxWidth: "100vw",
          backgroundColor: semanticColors.surface.card,
          borderLeft: `1px solid ${semanticColors.border.default}`,
          boxShadow: semanticShadows.dialog,
          zIndex: 51,
          display: "flex", flexDirection: "column",
          animation: `slideIn ${animationPresets.enter.duration} ${animationPresets.enter.easing}`,
          overflow: "hidden",
        }}
      >
        <style>{`@keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }`}</style>

        <div style={{ padding: "20px 20px 12px", borderBottom: `1px solid ${semanticColors.border.faint}` }}>
          <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
            <span style={{ ...textStyles.title3 as React.CSSProperties, color: semanticColors.text.primary, flex: 1, margin: 0 }}>
              Edit Task
            </span>
            <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close drawer">✕</Button>
          </Stack>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          <Stack spacing="lg" align="start" style={{ width: "100%" }}>
            <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} fullWidth />

            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px", fontWeight: 500 }}>
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                aria-label="Task description"
                style={{
                  width: "100%", boxSizing: "border-box", resize: "vertical",
                  background: semanticColors.surface.page, color: semanticColors.text.primary,
                  border: `1px solid ${semanticColors.border.default}`,
                  borderRadius: semanticRadius.input, padding: "8px 12px",
                  fontSize: textStyles.body.fontSize, fontFamily: textStyles.body.fontFamily,
                  outline: "none",
                }}
              />
            </div>

            <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

            <div style={{ width: "100%" }}>
              <span style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "6px", fontWeight: 500 }}>
                Status
              </span>
              <Stack orientation="horizontal" spacing="sm">
                {statusOptions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatus(s)}
                    aria-pressed={status === s}
                    style={{
                      flex: 1, padding: "6px 12px", borderRadius: semanticRadius.pill,
                      border: `1px solid ${status === s ? semanticColors.interactive.primary : semanticColors.border.subtle}`,
                      backgroundColor: status === s ? "rgba(0, 113, 227, 0.1)" : "transparent",
                      color: status === s ? semanticColors.interactive.primary : semanticColors.text.secondary,
                      cursor: "pointer", fontWeight: status === s ? 500 : 400,
                      fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily,
                      transition: `all ${animationPresets.feedback.duration} ease`,
                    }}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </Stack>
            </div>

            <div style={{ width: "100%" }}>
              <span style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "6px", fontWeight: 500 }}>
                Priority
              </span>
              <Stack orientation="horizontal" spacing="sm">
                {priorityOptions.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPriority(p)}
                    aria-pressed={priority === p}
                    style={{
                      flex: 1, padding: "6px 12px", borderRadius: semanticRadius.pill,
                      border: `1px solid ${priority === p ? semanticColors.interactive.primary : semanticColors.border.subtle}`,
                      backgroundColor: priority === p ? "rgba(0, 113, 227, 0.1)" : "transparent",
                      color: priority === p ? semanticColors.interactive.primary : semanticColors.text.secondary,
                      cursor: "pointer", fontWeight: priority === p ? 500 : 400,
                      fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily,
                      transition: `all ${animationPresets.feedback.duration} ease`,
                    }}
                  >
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </Stack>
            </div>

            <div style={{ width: "100%" }}>
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                Created {new Date(task.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
          </Stack>
        </div>

        <div style={{ padding: "12px 20px", borderTop: `1px solid ${semanticColors.border.faint}` }}>
          <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "space-between" }}>
            <Button size="sm" variant="ghost" onClick={handleDelete} aria-label="Delete task">Delete</Button>
            <Stack orientation="horizontal" spacing="sm">
              <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
              <Button size="sm" variant="primary" onClick={handleSave} disabled={!title.trim()}>Save</Button>
            </Stack>
          </Stack>
        </div>
      </div>
    </>
  );
}