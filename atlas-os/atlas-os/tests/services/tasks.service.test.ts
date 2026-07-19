import { describe, it, expect, vi, beforeEach } from "vitest";
import { taskService } from "@/lib/services/tasks.service";
import { TaskRepository } from "@/lib/services/repositories/tasks.repository";

vi.mock("@/lib/services/repositories/tasks.repository", () => {
  const mockRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  return {
    TaskRepository: class {
      constructor() {}
      create = mockRepo.create;
      getById = mockRepo.getById;
      getAll = mockRepo.getAll;
      update = mockRepo.update;
      softDelete = mockRepo.softDelete;
      restore = mockRepo.restore;
      hardDelete = mockRepo.hardDelete;
    },
  };
});

const validCreateData = {
  title: "My Task",
  description: null,
  status: "todo",
  priority: "medium",
  project_id: null,
  due_date: null,
  tags: [],
};

const validUpdateData = {
  title: "Updated Task",
};

describe("taskService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new TaskRepository();
  });

  describe("create", () => {
    it("should create a task with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validCreateData, user_id: "user1", workspace_id: "ws1" }, error: null };
      mockRepo.create.mockResolvedValue(expected);

      const result = await taskService.create(validCreateData, "user1", "ws1");

      expect(result).toEqual(expected);
      expect(mockRepo.create).toHaveBeenCalledWith({ ...validCreateData, user_id: "user1", workspace_id: "ws1" });
    });

    it("should return validation error for invalid data", async () => {
      const result = await taskService.create({ title: "" }, "user1", "ws1");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getById", () => {
    it("should get a task by id", async () => {
      const expected = { success: true, data: { id: "1" }, error: null };
      mockRepo.getById.mockResolvedValue(expected);

      const result = await taskService.getById("1");

      expect(result).toEqual(expected);
      expect(mockRepo.getById).toHaveBeenCalledWith("1");
    });
  });

  describe("getAll", () => {
    it("should get all tasks with default params", async () => {
      const expected = { success: true, data: [], error: null, count: 0, page: 1, pageSize: 50, totalPages: 0 };
      mockRepo.getAll.mockResolvedValue(expected);

      const result = await taskService.getAll();

      expect(result).toEqual(expected);
      expect(mockRepo.getAll).toHaveBeenCalledWith(
        expect.objectContaining({
          pagination: { page: 1, pageSize: 50 },
          filters: expect.arrayContaining([expect.objectContaining({ field: "deleted_at", operator: "is", value: null })]),
        })
      );
    });
  });

  describe("update", () => {
    it("should update a task with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validUpdateData }, error: null };
      mockRepo.update.mockResolvedValue(expected);

      const result = await taskService.update("1", validUpdateData);

      expect(result).toEqual(expected);
      expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ title: "Updated Task", id: "1" }));
    });

    it("should return validation error for invalid update data", async () => {
      const result = await taskService.update("1", { title: 123 });

      expect(result.success).toBe(false);
      expect(mockRepo.update).not.toHaveBeenCalled();
    });
  });

  describe("archive", () => {
    it("should archive a task", async () => {
      const expected = { success: true, data: { id: "1", deleted_at: "2024-01-01" }, error: null };
      mockRepo.softDelete.mockResolvedValue(expected);

      const result = await taskService.archive("1", "user1");

      expect(result).toEqual(expected);
      expect(mockRepo.softDelete).toHaveBeenCalledWith("1", "user1");
    });
  });

  describe("restore", () => {
    it("should restore a task", async () => {
      const expected = { success: true, data: { id: "1", deleted_at: null }, error: null };
      mockRepo.restore.mockResolvedValue(expected);

      const result = await taskService.restore("1");

      expect(result).toEqual(expected);
      expect(mockRepo.restore).toHaveBeenCalledWith("1");
    });
  });

  describe("delete", () => {
    it("should hard delete a task", async () => {
      const expected = { success: true, data: undefined, error: null };
      mockRepo.hardDelete.mockResolvedValue(expected);

      const result = await taskService.delete("1");

      expect(result).toEqual(expected);
      expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
    });
  });
});
