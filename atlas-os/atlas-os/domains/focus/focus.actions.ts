import { useFocusStore } from "./focus.store";
import type { FocusSession } from "./focus.types";
import {
  createFocusSessionSchema,
  updateFocusSessionSchema,
  type CreateFocusSessionInput,
  type UpdateFocusSessionInput,
} from "./focus.schema";
import { focusSessionService } from "@/lib/services/focus-sessions.service";
import { serviceMutation } from "@/lib/services/mutation-bridge";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapFocusSession(row: any): FocusSession {
  return {
    id: row.id ?? row.id, userId: row.user_id ?? row.userId, title: row.title,
    plannedMinutes: row.planned_minutes ?? row.plannedMinutes,
    actualSeconds: row.actual_seconds ?? row.actualSeconds,
    isCompleted: row.is_completed ?? row.isCompleted, tags: row.tags ?? [],
    createdAt: row.created_at ?? row.createdAt, updatedAt: row.updated_at ?? row.updatedAt,
    deletedAt: row.deleted_at ?? row.deletedAt ?? null,
    deletedBy: row.deleted_by ?? row.deletedBy ?? null,
  };
}

export async function createFocusSession(input: CreateFocusSessionInput): Promise<FocusSession | null> {
  const parsed = createFocusSessionSchema.parse(input);

  const result = await serviceMutation(
    () => focusSessionService.create(parsed, "current-user", "default"),
    {
      onSuccess: (data) => {
        const session = mapFocusSession(data);
        useFocusStore.getState().addSession(session);
      },
    }
  );

  if (result.success && result.data) {
    return mapFocusSession(result.data);
  }
  return null;
}

export async function updateFocusSession(input: UpdateFocusSessionInput): Promise<FocusSession | null> {
  const parsed = updateFocusSessionSchema.parse(input);
  const existing = useFocusStore.getState().sessions[parsed.id];
  if (!existing) return null;

  const result = await serviceMutation(
    () => focusSessionService.update(parsed.id, parsed),
    {
      onSuccess: (data) => {
        const updated = mapFocusSession(data);
        useFocusStore.getState().updateSession(parsed.id, updated);
      },
    }
  );

  if (result.success && result.data) {
    return mapFocusSession(result.data);
  }
  return null;
}

export async function completeFocusSession(id: string): Promise<void> {
  const store = useFocusStore.getState();
  const session = store.sessions[id];
  if (!session) return;

  const updated = {
    actual_seconds: store.elapsedSeconds,
    is_completed: true,
  };

  await focusSessionService.update(id, updated);

  store.updateSession(id, {
    actualSeconds: store.elapsedSeconds,
    isCompleted: true,
  });
  store.stopTimer();
}

export async function deleteFocusSession(id: string): Promise<void> {
  await focusSessionService.archive(id, "current-user");
  useFocusStore.getState().removeSession(id);
}
