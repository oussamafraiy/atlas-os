import { describe, it, expect, beforeEach } from "vitest";
import { useTaskStore } from "@/domains/tasks/task.store";
import type { Task } from "@/domains/tasks/task.types";

const baseTask: Task = {
  id: "task-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
  userId: "user-1",
  projectId: null,
  title: "Write tests",
  description: null,
  status: "todo",
  priority: "high",
  dueDate: "2024-06-01T00:00:00Z",
  completedAt: null,
  tags: ["testing"],
  sortOrder: 1,
};

describe("useTaskStore", () => {
  beforeEach(() => {
    useTaskStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useTaskStore.getState();
    expect(state.tasks).toEqual({});
    expect(state.selectedTaskIds).toEqual([]);
    expect(state.filters).toEqual({});
    expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Task CRUD", () => {
    it("setTasks should replace all tasks", () => {
      useTaskStore.getState().setTasks([baseTask]);
      expect(useTaskStore.getState().tasks).toEqual({ "task-1": baseTask });
    });

    it("addTask should add a task", () => {
      useTaskStore.getState().addTask(baseTask);
      expect(useTaskStore.getState().tasks["task-1"]).toEqual(baseTask);
    });

    it("addTask should append to existing tasks", () => {
      const task2: Task = { ...baseTask, id: "task-2", title: "Run tests" };
      useTaskStore.getState().addTask(baseTask);
      useTaskStore.getState().addTask(task2);
      expect(Object.keys(useTaskStore.getState().tasks)).toHaveLength(2);
    });

    it("updateTask should update an existing task", () => {
      useTaskStore.getState().addTask(baseTask);
      useTaskStore.getState().updateTask("task-1", { status: "doing", title: "Write unit tests" });
      const updated = useTaskStore.getState().tasks["task-1"];
      expect(updated.status).toBe("doing");
      expect(updated.title).toBe("Write unit tests");
      expect(updated.updatedAt).not.toBe(baseTask.updatedAt);
    });

    it("updateTask should do nothing for non-existent task", () => {
      useTaskStore.getState().addTask(baseTask);
      useTaskStore.getState().updateTask("nonexistent", { status: "done" });
      expect(useTaskStore.getState().tasks["task-1"]).toEqual(baseTask);
    });

    it("removeTask should remove a task", () => {
      useTaskStore.getState().addTask(baseTask);
      useTaskStore.getState().removeTask("task-1");
      expect(useTaskStore.getState().tasks).toEqual({});
    });

    it("removeTask should filter out removed task from selectedTaskIds", () => {
      useTaskStore.getState().addTask(baseTask);
      useTaskStore.getState().toggleTaskSelection("task-1");
      useTaskStore.getState().removeTask("task-1");
      expect(useTaskStore.getState().selectedTaskIds).not.toContain("task-1");
    });
  });

  describe("Selection", () => {
    it("toggleTaskSelection should add id when not selected", () => {
      useTaskStore.getState().toggleTaskSelection("task-1");
      expect(useTaskStore.getState().selectedTaskIds).toEqual(["task-1"]);
    });

    it("toggleTaskSelection should remove id when already selected", () => {
      useTaskStore.getState().toggleTaskSelection("task-1");
      useTaskStore.getState().toggleTaskSelection("task-1");
      expect(useTaskStore.getState().selectedTaskIds).toEqual([]);
    });

    it("selectAllTasks should set all ids", () => {
      useTaskStore.getState().selectAllTasks(["task-1", "task-2"]);
      expect(useTaskStore.getState().selectedTaskIds).toEqual(["task-1", "task-2"]);
    });

    it("clearSelection should empty selectedTaskIds", () => {
      useTaskStore.getState().toggleTaskSelection("task-1");
      useTaskStore.getState().clearSelection();
      expect(useTaskStore.getState().selectedTaskIds).toEqual([]);
    });
  });

  describe("UI Actions", () => {
    it("setFilters should merge filters", () => {
      useTaskStore.getState().setFilters({ status: ["todo"] });
      expect(useTaskStore.getState().filters).toEqual({ status: ["todo"] });
    });

    it("setFilters should merge with existing filters", () => {
      useTaskStore.getState().setFilters({ status: ["todo"] });
      useTaskStore.getState().setFilters({ priority: ["high"] });
      expect(useTaskStore.getState().filters).toEqual({ status: ["todo"], priority: ["high"] });
    });

    it("resetFilters should clear filters", () => {
      useTaskStore.getState().setFilters({ status: ["todo"] });
      useTaskStore.getState().resetFilters();
      expect(useTaskStore.getState().filters).toEqual({});
    });

    it("setSort should update sort", () => {
      useTaskStore.getState().setSort("dueDate", "asc");
      expect(useTaskStore.getState().sort).toEqual({ field: "dueDate", direction: "asc" });
    });

    it("setLoading should set isLoading", () => {
      useTaskStore.getState().setLoading(true);
      expect(useTaskStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useTaskStore.getState().setError("Error loading tasks");
      expect(useTaskStore.getState().error).toBe("Error loading tasks");
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useTaskStore.getState().addTask(baseTask);
      useTaskStore.getState().toggleTaskSelection("task-1");
      useTaskStore.getState().setFilters({ status: ["todo"] });
      useTaskStore.getState().setLoading(true);

      useTaskStore.getState().reset();

      const state = useTaskStore.getState();
      expect(state.tasks).toEqual({});
      expect(state.selectedTaskIds).toEqual([]);
      expect(state.filters).toEqual({});
      expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
