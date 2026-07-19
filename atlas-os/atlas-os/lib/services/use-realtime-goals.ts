"use client";

import { useCallback } from "react";
import { useRealtimeSubscription } from "./use-realtime";
import { useGoalStore } from "@/domains/goals/goal.store";
import type { Goal } from "@/domains/goals/goal.types";

export function useRealtimeGoals(enabled = true) {
  const addGoal = useGoalStore((s) => s.addGoal);
  const updateGoal = useGoalStore((s) => s.updateGoal);
  const removeGoal = useGoalStore((s) => s.removeGoal);

  const onInsert = useCallback((goal: Goal) => {
    addGoal(goal);
  }, [addGoal]);

  const onUpdate = useCallback((goal: Goal) => {
    updateGoal(goal.id, goal);
  }, [updateGoal]);

  const onDelete = useCallback(({ id }: { id: string }) => {
    removeGoal(id);
  }, [removeGoal]);

  return useRealtimeSubscription<Goal>({
    table: "goals",
    onInsert,
    onUpdate,
    onDelete,
    enabled,
  });
}
