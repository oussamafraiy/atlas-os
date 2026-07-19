import { describe, it, expect, beforeEach } from "vitest";
import { useProjectStore } from "@/domains/projects/project.store";
import { ProjectStatus, ProjectPriority } from "@/domains/projects/project.types";
import type { Project } from "@/domains/projects/project.types";

const baseProject: Project = {
  id: "project-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
  userId: "user-1",
  goalId: null,
  title: "Build Dashboard",
  description: "Analytics dashboard",
  status: ProjectStatus.Active,
  priority: ProjectPriority.High,
  targetDate: "2024-06-01T00:00:00Z",
  completedAt: null,
  startDate: "2024-01-15T00:00:00Z",
  progress: 40,
  confidence: 0.7,
  sortOrder: 1,
  tags: ["dashboard", "analytics"],
  color: "#10b981",
  taskCount: 5,
  completedTaskCount: 2,
};

describe("useProjectStore", () => {
  beforeEach(() => {
    useProjectStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useProjectStore.getState();
    expect(state.projects).toEqual({});
    expect(state.filters).toEqual({});
    expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
    expect(state.selectedProjectId).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Project CRUD", () => {
    it("setProjects should replace all projects", () => {
      useProjectStore.getState().setProjects([baseProject]);
      expect(useProjectStore.getState().projects).toEqual({ "project-1": baseProject });
    });

    it("addProject should add a project", () => {
      useProjectStore.getState().addProject(baseProject);
      expect(useProjectStore.getState().projects["project-1"]).toEqual(baseProject);
    });

    it("addProject should append to existing projects", () => {
      const p2: Project = { ...baseProject, id: "project-2", title: "Auth system" };
      useProjectStore.getState().addProject(baseProject);
      useProjectStore.getState().addProject(p2);
      expect(Object.keys(useProjectStore.getState().projects)).toHaveLength(2);
    });

    it("updateProject should update an existing project", () => {
      useProjectStore.getState().addProject(baseProject);
      useProjectStore.getState().updateProject("project-1", { progress: 60, title: "Build Analytics Dashboard" });
      const updated = useProjectStore.getState().projects["project-1"];
      expect(updated.progress).toBe(60);
      expect(updated.title).toBe("Build Analytics Dashboard");
      expect(updated.updatedAt).not.toBe(baseProject.updatedAt);
    });

    it("updateProject should do nothing for non-existent project", () => {
      useProjectStore.getState().addProject(baseProject);
      useProjectStore.getState().updateProject("nonexistent", { progress: 100 });
      expect(useProjectStore.getState().projects["project-1"]).toEqual(baseProject);
    });

    it("removeProject should remove a project", () => {
      useProjectStore.getState().addProject(baseProject);
      useProjectStore.getState().removeProject("project-1");
      expect(useProjectStore.getState().projects).toEqual({});
    });

    it("removeProject should clear selectedProjectId when removing selected project", () => {
      useProjectStore.getState().addProject(baseProject);
      useProjectStore.getState().selectProject("project-1");
      useProjectStore.getState().removeProject("project-1");
      expect(useProjectStore.getState().selectedProjectId).toBeNull();
    });
  });

  describe("UI Actions", () => {
    it("setFilters should merge filters", () => {
      useProjectStore.getState().setFilters({ status: [ProjectStatus.Active] });
      expect(useProjectStore.getState().filters).toEqual({ status: [ProjectStatus.Active] });
    });

    it("setFilters should merge with existing filters", () => {
      useProjectStore.getState().setFilters({ status: [ProjectStatus.Active] });
      useProjectStore.getState().setFilters({ priority: [ProjectPriority.High] });
      expect(useProjectStore.getState().filters).toEqual({
        status: [ProjectStatus.Active],
        priority: [ProjectPriority.High],
      });
    });

    it("resetFilters should clear filters", () => {
      useProjectStore.getState().setFilters({ status: [ProjectStatus.Active] });
      useProjectStore.getState().resetFilters();
      expect(useProjectStore.getState().filters).toEqual({});
    });

    it("setSort should update sort", () => {
      useProjectStore.getState().setSort("progress", "asc");
      expect(useProjectStore.getState().sort).toEqual({ field: "progress", direction: "asc" });
    });

    it("selectProject should set selectedProjectId", () => {
      useProjectStore.getState().selectProject("project-1");
      expect(useProjectStore.getState().selectedProjectId).toBe("project-1");
    });

    it("selectProject should accept null", () => {
      useProjectStore.getState().selectProject("project-1");
      useProjectStore.getState().selectProject(null);
      expect(useProjectStore.getState().selectedProjectId).toBeNull();
    });

    it("setLoading should set isLoading", () => {
      useProjectStore.getState().setLoading(true);
      expect(useProjectStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useProjectStore.getState().setError("Failed to load");
      expect(useProjectStore.getState().error).toBe("Failed to load");
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useProjectStore.getState().addProject(baseProject);
      useProjectStore.getState().selectProject("project-1");
      useProjectStore.getState().setFilters({ status: [ProjectStatus.Active] });
      useProjectStore.getState().setLoading(true);
      useProjectStore.getState().setError("err");

      useProjectStore.getState().reset();

      const state = useProjectStore.getState();
      expect(state.projects).toEqual({});
      expect(state.filters).toEqual({});
      expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
      expect(state.selectedProjectId).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
