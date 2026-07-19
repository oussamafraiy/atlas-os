import { describe, it, expect, vi, beforeEach } from "vitest";
import { useTaskStore } from "@/domains/tasks/task.store";
import type { Task } from "@/domains/tasks/task.types";

const mockServiceMutation = vi.fn();
const mockTaskService = {
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/tasks.service", () => ({
  taskService: mockTaskService,
}));

const mockTask: Task = {
  id: "task-1",
  userId: "user-1",
  projectId: null,
  title: "Test Task",
  description: null,
  status: "todo",
  priority: "medium",
  dueDate: null,
  completedAt: null,
  tags: [],
  sortOrder: 0,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
};

const mockTaskRow = {
  id: "task-1",
  user_id: "user-1",
  project_id: null,
  title: "Test Task",
  description: null,
  status: "todo",
  priority: "medium",
  due_date: null,
  completed_at: null,
  tags: [],
  sort_order: 0,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
  version: 1,
};

describe("task actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useTaskStore.getState().reset();
    useTaskStore.getState().addTask(mockTask);
  });

  describe("createTask", () => {
    it("validates input and calls serviceMutation", async () => {
      const { createTask } = await import("@/domains/tasks/task.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockTaskRow, error: null });

      const result = await createTask({ title: "Test Task" });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function), setError: expect.any(Function) })
      );
      expect(result).toEqual(mockTask);
    });

    it("adds task to store on success", async () => {
      const { createTask } = await import("@/domains/tasks/task.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockTaskService.create.mockResolvedValue({ success: true, data: mockTaskRow, error: null });

      await createTask({ title: "Test Task" });

      expect(useTaskStore.getState().tasks["task-1"]).toBeDefined();
      expect(useTaskStore.getState().tasks["task-1"].title).toBe("Test Task");
    });

    it("returns null on failure", async () => {
      const { createTask } = await import("@/domains/tasks/task.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await createTask({ title: "Test Task" });

      expect(result).toBeNull();
    });
  });

  describe("updateTask", () => {
    it("validates input and calls serviceMutation", async () => {
      const { updateTask } = await import("@/domains/tasks/task.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockTaskRow, error: null });

      const result = await updateTask({ id: "task-1", title: "Updated" });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function), setError: expect.any(Function) })
      );
      expect(result).toEqual(mockTask);
    });

    it("returns null on failure", async () => {
      const { updateTask } = await import("@/domains/tasks/task.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await updateTask({ id: "task-1", title: "Updated" });

      expect(result).toBeNull();
    });
  });

  describe("deleteTask", () => {
    it("calls serviceMutation and removes from store", async () => {
      const { deleteTask } = await import("@/domains/tasks/task.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockTaskService.delete.mockResolvedValue({ success: true, data: undefined, error: null });

      await deleteTask("task-1");

      expect(mockTaskService.delete).toHaveBeenCalledWith("task-1");
      expect(useTaskStore.getState().tasks["task-1"]).toBeUndefined();
    });
  });

  describe("bulkDeleteTasks", () => {
    it("calls serviceMutation for each task", async () => {
      const { bulkDeleteTasks } = await import("@/domains/tasks/task.actions");
      useTaskStore.getState().addTask({ ...mockTask, id: "task-2" });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockTaskService.delete.mockResolvedValue({ success: true, data: undefined, error: null });

      await bulkDeleteTasks(["task-1", "task-2"]);

      expect(mockTaskService.delete).toHaveBeenCalledTimes(2);
      expect(Object.keys(useTaskStore.getState().tasks)).toHaveLength(0);
    });
  });

  describe("bulkUpdateStatus", () => {
    it("updates status for each task in store", async () => {
      const { bulkUpdateStatus } = await import("@/domains/tasks/task.actions");
      useTaskStore.getState().addTask({ ...mockTask, id: "task-2" });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockTaskService.update.mockResolvedValue({ success: true, data: mockTaskRow, error: null });

      await bulkUpdateStatus(["task-1", "task-2"], "done");

      expect(mockTaskService.update).toHaveBeenCalledTimes(2);
      expect(useTaskStore.getState().tasks["task-1"].status).toBe("done");
      expect(useTaskStore.getState().tasks["task-2"].status).toBe("done");
    });

    it("skips tasks not in store", async () => {
      const { bulkUpdateStatus } = await import("@/domains/tasks/task.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockTaskRow, error: null });

      await bulkUpdateStatus(["nonexistent"], "done");

      expect(mockServiceMutation).not.toHaveBeenCalled();
    });

    it("sets completed_at to null for non-done status", async () => {
      const { bulkUpdateStatus } = await import("@/domains/tasks/task.actions");
      useTaskStore.getState().addTask({ ...mockTask, id: "task-2" });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockTaskService.update.mockResolvedValue({ success: true, data: mockTaskRow, error: null });

      await bulkUpdateStatus(["task-1", "task-2"], "doing");

      expect(mockTaskService.update).toHaveBeenCalledWith(
        "task-1",
        expect.objectContaining({ completed_at: null, status: "doing" })
      );
    });
  });

  describe("bulkUpdatePriority", () => {
    it("updates priority for each task in store", async () => {
      const { bulkUpdatePriority } = await import("@/domains/tasks/task.actions");
      useTaskStore.getState().addTask({ ...mockTask, id: "task-2" });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockTaskService.update.mockResolvedValue({ success: true, data: mockTaskRow, error: null });

      await bulkUpdatePriority(["task-1", "task-2"], "high");

      expect(mockTaskService.update).toHaveBeenCalledTimes(2);
      expect(useTaskStore.getState().tasks["task-1"].priority).toBe("high");
      expect(useTaskStore.getState().tasks["task-2"].priority).toBe("high");
    });

    it("skips tasks not in store", async () => {
      const { bulkUpdatePriority } = await import("@/domains/tasks/task.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockTaskRow, error: null });

      await bulkUpdatePriority(["nonexistent"], "high");

      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });
});
