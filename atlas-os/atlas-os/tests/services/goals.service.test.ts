import { describe, it, expect, vi, beforeEach } from "vitest";
import { goalService, keyResultService, milestoneService } from "@/lib/services/goals.service";
import { GoalRepository, KeyResultRepository, MilestoneRepository } from "@/lib/services/repositories/goals.repository";


vi.mock("@/lib/services/repositories/goals.repository", () => {
  const goalRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  const keyResultRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  const milestoneRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  return {
    GoalRepository: class {
      constructor() {}
      create = goalRepo.create;
      getById = goalRepo.getById;
      getAll = goalRepo.getAll;
      update = goalRepo.update;
      softDelete = goalRepo.softDelete;
      restore = goalRepo.restore;
      hardDelete = goalRepo.hardDelete;
    },
    KeyResultRepository: class {
      constructor() {}
      create = keyResultRepo.create;
      getById = keyResultRepo.getById;
      getAll = keyResultRepo.getAll;
      update = keyResultRepo.update;
      softDelete = keyResultRepo.softDelete;
      restore = keyResultRepo.restore;
      hardDelete = keyResultRepo.hardDelete;
    },
    MilestoneRepository: class {
      constructor() {}
      create = milestoneRepo.create;
      getById = milestoneRepo.getById;
      getAll = milestoneRepo.getAll;
      update = milestoneRepo.update;
      softDelete = milestoneRepo.softDelete;
      restore = milestoneRepo.restore;
      hardDelete = milestoneRepo.hardDelete;
    },
  };
});

const validCreateData = {
  title: "My Goal",
  description: null,
  status: "draft",
  priority: "medium",
  visibility: "private",
  timeframe: "monthly",
  target_date: null,
  start_date: null,
  parent_goal_id: null,
  tags: [],
  color: null,
};

const validUpdateData = {
  title: "Updated Goal",
};

describe("goalService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new GoalRepository();
  });

  describe("create", () => {
    it("should create a goal with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validCreateData, user_id: "user1", workspace_id: "ws1" }, error: null };
      mockRepo.create.mockResolvedValue(expected);

      const result = await goalService.create(validCreateData, "user1", "ws1");

      expect(result).toEqual(expected);
      expect(mockRepo.create).toHaveBeenCalledWith({ ...validCreateData, user_id: "user1", workspace_id: "ws1" });
    });

    it("should return validation error for invalid data", async () => {
      const result = await goalService.create({ title: "" }, "user1", "ws1");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getById", () => {
    it("should get a goal by id", async () => {
      const expected = { success: true, data: { id: "1" }, error: null };
      mockRepo.getById.mockResolvedValue(expected);

      const result = await goalService.getById("1");

      expect(result).toEqual(expected);
      expect(mockRepo.getById).toHaveBeenCalledWith("1");
    });
  });

  describe("getAll", () => {
    it("should get all goals with default params", async () => {
      const expected = { success: true, data: [], error: null, count: 0, page: 1, pageSize: 50, totalPages: 0 };
      mockRepo.getAll.mockResolvedValue(expected);

      const result = await goalService.getAll();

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
    it("should update a goal with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validUpdateData }, error: null };
      mockRepo.update.mockResolvedValue(expected);

      const result = await goalService.update("1", validUpdateData);

      expect(result).toEqual(expected);
      expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ title: "Updated Goal", id: "1" }));
    });

    it("should return validation error for invalid update data", async () => {
      const result = await goalService.update("1", { title: 123 });

      expect(result.success).toBe(false);
      expect(mockRepo.update).not.toHaveBeenCalled();
    });
  });

  describe("archive", () => {
    it("should archive a goal", async () => {
      const expected = { success: true, data: { id: "1", deleted_at: "2024-01-01" }, error: null };
      mockRepo.softDelete.mockResolvedValue(expected);

      const result = await goalService.archive("1", "user1");

      expect(result).toEqual(expected);
      expect(mockRepo.softDelete).toHaveBeenCalledWith("1", "user1");
    });
  });

  describe("restore", () => {
    it("should restore a goal", async () => {
      const expected = { success: true, data: { id: "1", deleted_at: null }, error: null };
      mockRepo.restore.mockResolvedValue(expected);

      const result = await goalService.restore("1");

      expect(result).toEqual(expected);
      expect(mockRepo.restore).toHaveBeenCalledWith("1");
    });
  });

  describe("delete", () => {
    it("should hard delete a goal", async () => {
      const expected = { success: true, data: undefined, error: null };
      mockRepo.hardDelete.mockResolvedValue(expected);

      const result = await goalService.delete("1");

      expect(result).toEqual(expected);
      expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
    });
  });
});

describe("keyResultService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new KeyResultRepository();
  });

  it("should create a key result with valid data", async () => {
    const data = { goal_id: "goal1", title: "KR 1", target_value: 100 };
    const expected = { success: true, data: { id: "1", ...data }, error: null };
    mockRepo.create.mockResolvedValue(expected);

    const result = await keyResultService.create(data);

    expect(result).toEqual(expected);
    expect(mockRepo.create).toHaveBeenCalledWith(expect.objectContaining({ goal_id: "goal1", title: "KR 1", target_value: 100 }));
  });

  it("should return validation error for invalid key result data", async () => {
    const result = await keyResultService.create({ goal_id: "goal1" });

    expect(result.success).toBe(false);
    expect(mockRepo.create).not.toHaveBeenCalled();
  });

  it("should update a key result", async () => {
    const data = { title: "Updated KR", target_value: 200 };
    mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", ...data }, error: null });

    const result = await keyResultService.update("1", data);

    expect(result.success).toBe(true);
    expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ title: "Updated KR", target_value: 200, id: "1" }));
  });

  it("should delete a key result", async () => {
    mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

    const result = await keyResultService.delete("1");

    expect(result.success).toBe(true);
    expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
  });
});

describe("milestoneService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new MilestoneRepository();
  });

  it("should create a milestone with valid data", async () => {
    const data = { goal_id: "goal1", title: "Milestone 1" };
    const expected = { success: true, data: { id: "1", ...data }, error: null };
    mockRepo.create.mockResolvedValue(expected);

    const result = await milestoneService.create(data);

    expect(result).toEqual(expected);
    expect(mockRepo.create).toHaveBeenCalledWith(expect.objectContaining({ goal_id: "goal1", title: "Milestone 1" }));
  });

  it("should return validation error for invalid milestone data", async () => {
    const result = await milestoneService.create({ goal_id: "goal1" });

    expect(result.success).toBe(false);
    expect(mockRepo.create).not.toHaveBeenCalled();
  });

  it("should update a milestone", async () => {
    const data = { title: "Updated Milestone" };
    mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", ...data }, error: null });

    const result = await milestoneService.update("1", data);

    expect(result.success).toBe(true);
    expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ title: "Updated Milestone", id: "1" }));
  });

  it("should delete a milestone", async () => {
    mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

    const result = await milestoneService.delete("1");

    expect(result.success).toBe(true);
    expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
  });
});
