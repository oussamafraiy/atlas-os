"use client";

import { useCallback } from "react";
import { useRealtimeSubscription } from "./use-realtime";
import { useProjectStore } from "@/domains/projects/project.store";
import type { Project } from "@/domains/projects/project.types";

export function useRealtimeProjects(enabled = true) {
  const addProject = useProjectStore((s) => s.addProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const removeProject = useProjectStore((s) => s.removeProject);

  const onInsert = useCallback((project: Project) => {
    addProject(project);
  }, [addProject]);

  const onUpdate = useCallback((project: Project) => {
    updateProject(project.id, project);
  }, [updateProject]);

  const onDelete = useCallback(({ id }: { id: string }) => {
    removeProject(id);
  }, [removeProject]);

  return useRealtimeSubscription<Project>({
    table: "projects",
    onInsert,
    onUpdate,
    onDelete,
    enabled,
  });
}
