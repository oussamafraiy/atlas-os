"use client";

import { useCallback } from "react";
import { useRealtimeSubscription } from "./use-realtime";
import { useTaskStore } from "@/domains/tasks/task.store";
import type { Task } from "@/domains/tasks/task.types";

export function useRealtimeTasks(enabled = true) {
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const removeTask = useTaskStore((s) => s.removeTask);

  const onInsert = useCallback((task: Task) => {
    addTask(task);
  }, [addTask]);

  const onUpdate = useCallback((task: Task) => {
    updateTask(task.id, task);
  }, [updateTask]);

  const onDelete = useCallback(({ id }: { id: string }) => {
    removeTask(id);
  }, [removeTask]);

  return useRealtimeSubscription<Task>({
    table: "tasks",
    onInsert,
    onUpdate,
    onDelete,
    enabled,
  });
}
