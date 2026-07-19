import { describe, it, expect, vi, beforeEach } from "vitest";
import { habitService, habitLogService } from "@/lib/services/habits.service";
import { HabitRepository, HabitLogRepository } from "@/lib/services/repositories/habits.repository";

vi.mock("@/lib/services/repositories/habits.repository", () => {
  const habitRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  const habitLogRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  return {
    HabitRepository: class {
      constructor() {}
      create = habitRepo.create;
      getById = habitRepo.getById;
      getAll = habitRepo.getAll;
      update = habitRepo.update;
      softDelete = habitRepo.softDelete;
      restore = habitRepo.restore;
      hardDelete = habitRepo.hardDelete;
    },
    HabitLogRepository: class {
      constructor() {}
      create = habitLogRepo.create;
      getById = habitLogRepo.getById;
      getAll = habitLogRepo.getAll;
      update = habitLogRepo.update;
      softDelete = habitLogRepo.softDelete;
      restore = habitLogRepo.restore;
      hardDelete = habitLogRepo.hardDelete;
    },
  };
});

const validHabitData = {
  name: "My Habit",
  description: null,
  frequency: "daily",
  category: null,
  tags: [],
  color: null,
  target_count: 1,
};

const validHabitLogData = {
  habit_id: "habit1",
  date: "2024-01-01",
  completed: true,
  note: null,
};

describe("habitService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new HabitRepository();
  });

  describe("create", () => {
    it("should create a habit with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validHabitData, user_id: "user1", workspace_id: "ws1" }, error: null };
      mockRepo.create.mockResolvedValue(expected);

      const result = await habitService.create(validHabitData, "user1", "ws1");

      expect(result).toEqual(expected);
      expect(mockRepo.create).toHaveBeenCalledWith({ ...validHabitData, user_id: "user1", workspace_id: "ws1" });
    });

    it("should return validation error for invalid data", async () => {
      const result = await habitService.create({ name: "" }, "user1", "ws1");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getById", () => {
    it("should get a habit by id", async () => {
      const expected = { success: true, data: { id: "1" }, error: null };
      mockRepo.getById.mockResolvedValue(expected);

      const result = await habitService.getById("1");

      expect(result).toEqual(expected);
      expect(mockRepo.getById).toHaveBeenCalledWith("1");
    });
  });

  describe("getAll", () => {
    it("should get all habits with default params", async () => {
      const expected = { success: true, data: [], error: null, count: 0, page: 1, pageSize: 50, totalPages: 0 };
      mockRepo.getAll.mockResolvedValue(expected);

      const result = await habitService.getAll();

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
    it("should update a habit with valid data", async () => {
      const data = { name: "Updated Habit" };
      mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", ...data }, error: null });

      const result = await habitService.update("1", data);

      expect(result.success).toBe(true);
      expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ name: "Updated Habit", id: "1" }));
    });

    it("should return validation error for invalid update data", async () => {
      const result = await habitService.update("1", { name: 123 });

      expect(result.success).toBe(false);
      expect(mockRepo.update).not.toHaveBeenCalled();
    });
  });

  describe("archive", () => {
    it("should archive a habit", async () => {
      mockRepo.softDelete.mockResolvedValue({ success: true, data: { id: "1", deleted_at: "2024-01-01" }, error: null });

      const result = await habitService.archive("1", "user1");

      expect(result.success).toBe(true);
      expect(mockRepo.softDelete).toHaveBeenCalledWith("1", "user1");
    });
  });

  describe("restore", () => {
    it("should restore a habit", async () => {
      mockRepo.restore.mockResolvedValue({ success: true, data: { id: "1", deleted_at: null }, error: null });

      const result = await habitService.restore("1");

      expect(result.success).toBe(true);
      expect(mockRepo.restore).toHaveBeenCalledWith("1");
    });
  });

  describe("delete", () => {
    it("should hard delete a habit", async () => {
      mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

      const result = await habitService.delete("1");

      expect(result.success).toBe(true);
      expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
    });
  });
});

describe("habitLogService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new HabitLogRepository();
  });

  it("should create a habit log with valid data", async () => {
    mockRepo.create.mockResolvedValue({ success: true, data: { id: "1", ...validHabitLogData, user_id: "user1" }, error: null });

    const result = await habitLogService.create(validHabitLogData, "user1");

    expect(result.success).toBe(true);
    expect(mockRepo.create).toHaveBeenCalledWith({ ...validHabitLogData, user_id: "user1" });
  });

  it("should return validation error for invalid habit log data", async () => {
    const result = await habitLogService.create({ habit_id: "habit1" }, "user1");

    expect(result.success).toBe(false);
    expect(mockRepo.create).not.toHaveBeenCalled();
  });

  it("should update a habit log", async () => {
    mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", completed: false }, error: null });

    const result = await habitLogService.update("1", { completed: false });

    expect(result.success).toBe(true);
    expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ completed: false, id: "1" }));
  });

  it("should delete a habit log", async () => {
    mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

    const result = await habitLogService.delete("1");

    expect(result.success).toBe(true);
    expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
  });
});
