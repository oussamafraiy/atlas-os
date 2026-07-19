import { describe, it, expect, vi, beforeEach } from "vitest";
import { useProjectStore } from "@/domains/projects/project.store";
import { ProjectStatus, ProjectPriority, type Project } from "@/domains/projects/project.types";

const mockServiceMutation = vi.fn();
const mockProjectService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/projects.service", () => ({
  projectService: mockProjectService,
}));

const mockProject: Project = {
  id: "project-1",
  userId: "user-1",
  goalId: null,
  title: "Test Project",
  description: null,
  status: ProjectStatus.Planning,
  priority: ProjectPriority.Medium,
  targetDate: null,
  startDate: null,
  completedAt: null,
  progress: 0,
  confidence: 0,
  sortOrder: 0,
  tags: [],
  color: null,
  taskCount: 0,
  completedTaskCount: 0,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
};

const mockProjectRow = {
  id: "project-1",
  user_id: "user-1",
  goal_id: null,
  title: "Test Project",
  description: null,
  status: "planning",
  priority: "medium",
  target_date: null,
  start_date: null,
  completed_at: null,
  progress: 0,
  confidence: 0,
  sort_order: 0,
  tags: [],
  color: null,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
  version: 1,
};

describe("project actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useProjectStore.getState().reset();
    useProjectStore.getState().addProject(mockProject);
  });

  describe("createProject", () => {
    it("validates input and calls serviceMutation", async () => {
      const { createProject } = await import("@/domains/projects/project.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockProjectRow, error: null });

      const result = await createProject({ title: "Test Project" });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function), setError: expect.any(Function) })
      );
      expect(result).toEqual(mockProject);
    });

    it("adds project to store on success", async () => {
      const { createProject } = await import("@/domains/projects/project.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockProjectService.create.mockResolvedValue({ success: true, data: mockProjectRow, error: null });

      await createProject({ title: "Test Project" });

      expect(useProjectStore.getState().projects["project-1"]).toBeDefined();
    });

    it("returns null on failure", async () => {
      const { createProject } = await import("@/domains/projects/project.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await createProject({ title: "Test Project" });

      expect(result).toBeNull();
    });
  });

  describe("updateProject", () => {
    it("validates and calls serviceMutation", async () => {
      const { updateProject } = await import("@/domains/projects/project.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockProjectRow, error: null });

      const result = await updateProject({ id: "project-1", title: "Updated" });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function) })
      );
      expect(result).toEqual(mockProject);
    });

    it("returns null on failure", async () => {
      const { updateProject } = await import("@/domains/projects/project.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await updateProject({ id: "project-1", title: "Updated" });

      expect(result).toBeNull();
    });
  });

  describe("archiveProject", () => {
    it("calls serviceMutation with archive and updates store", async () => {
      const { archiveProject } = await import("@/domains/projects/project.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockProjectRow, error: null };
      });
      mockProjectService.archive.mockResolvedValue({ success: true, data: mockProjectRow, error: null });

      await archiveProject("project-1");

      expect(mockProjectService.archive).toHaveBeenCalledWith("project-1", "current-user");
      const store = useProjectStore.getState();
      expect(store.projects["project-1"].status).toBe(ProjectStatus.Cancelled);
      expect(store.projects["project-1"].deletedBy).toBe("current-user");
    });
  });

  describe("completeProject", () => {
    it("updates status in store and service", async () => {
      const { completeProject } = await import("@/domains/projects/project.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockProjectRow, error: null };
      });
      mockProjectService.update.mockResolvedValue({ success: true, data: mockProjectRow, error: null });

      await completeProject("project-1");

      expect(mockProjectService.update).toHaveBeenCalledWith(
        "project-1",
        expect.objectContaining({ status: "completed" })
      );
      const store = useProjectStore.getState();
      expect(store.projects["project-1"].status).toBe(ProjectStatus.Completed);
      expect(store.projects["project-1"].progress).toBe(100);
    });

    it("does nothing if project not in store", async () => {
      const { completeProject } = await import("@/domains/projects/project.actions");
      useProjectStore.getState().reset();

      await completeProject("nonexistent");

      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("duplicateProject", () => {
    it("copies from store and creates new", async () => {
      const { duplicateProject } = await import("@/domains/projects/project.actions");
      const newRow = { ...mockProjectRow, id: "project-2", title: "Test Project (Copy)" };
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockProjectService.create.mockResolvedValue({ success: true, data: newRow, error: null });

      const result = await duplicateProject("project-1");

      expect(mockProjectService.create).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Test Project (Copy)" }),
        "current-user",
        "current-workspace"
      );
      expect(result?.title).toBe("Test Project (Copy)");
    });

    it("returns null if original not in store", async () => {
      const { duplicateProject } = await import("@/domains/projects/project.actions");
      useProjectStore.getState().reset();

      const result = await duplicateProject("nonexistent");

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });

    it("returns null on create failure", async () => {
      const { duplicateProject } = await import("@/domains/projects/project.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await duplicateProject("project-1");

      expect(result).toBeNull();
    });
  });
});
