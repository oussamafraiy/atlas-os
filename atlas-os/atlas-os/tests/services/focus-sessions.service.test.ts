import { describe, it, expect, vi, beforeEach } from "vitest";
import { focusSessionService, focusBlockService, availabilitySlotService } from "@/lib/services/focus-sessions.service";
import { FocusSessionRepository, FocusBlockRepository, AvailabilitySlotRepository } from "@/lib/services/repositories/focus-sessions.repository";

vi.mock("@/lib/services/repositories/focus-sessions.repository", () => {
  const focusSessionRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  const focusBlockRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  const availabilitySlotRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  return {
    FocusSessionRepository: class {
      constructor() {}
      create = focusSessionRepo.create;
      getById = focusSessionRepo.getById;
      getAll = focusSessionRepo.getAll;
      update = focusSessionRepo.update;
      softDelete = focusSessionRepo.softDelete;
      restore = focusSessionRepo.restore;
      hardDelete = focusSessionRepo.hardDelete;
    },
    FocusBlockRepository: class {
      constructor() {}
      create = focusBlockRepo.create;
      getById = focusBlockRepo.getById;
      getAll = focusBlockRepo.getAll;
      update = focusBlockRepo.update;
      softDelete = focusBlockRepo.softDelete;
      restore = focusBlockRepo.restore;
      hardDelete = focusBlockRepo.hardDelete;
    },
    AvailabilitySlotRepository: class {
      constructor() {}
      create = availabilitySlotRepo.create;
      getById = availabilitySlotRepo.getById;
      getAll = availabilitySlotRepo.getAll;
      update = availabilitySlotRepo.update;
      softDelete = availabilitySlotRepo.softDelete;
      restore = availabilitySlotRepo.restore;
      hardDelete = availabilitySlotRepo.hardDelete;
    },
  };
});

const validFocusSessionData = {
  title: "Focus Session",
  planned_minutes: 25,
  tags: [],
};

const validFocusBlockData = {
  title: "Focus Block",
  description: null,
  block_date: "2024-01-01",
  start_time: "09:00",
  end_time: "10:00",
  is_recurring: false,
  recurring_pattern: null,
  tags: [],
  color: null,
};

const validAvailabilitySlotData = {
  day_of_week: "monday",
  start_time: "09:00",
  end_time: "17:00",
  is_available: true,
  label: null,
  type: "focus",
};

describe("focusSessionService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new FocusSessionRepository();
  });

  describe("create", () => {
    it("should create a focus session with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validFocusSessionData, user_id: "user1", workspace_id: "ws1" }, error: null };
      mockRepo.create.mockResolvedValue(expected);

      const result = await focusSessionService.create(validFocusSessionData, "user1", "ws1");

      expect(result).toEqual(expected);
      expect(mockRepo.create).toHaveBeenCalledWith({ ...validFocusSessionData, user_id: "user1", workspace_id: "ws1" });
    });

    it("should return validation error for invalid data", async () => {
      const result = await focusSessionService.create({ planned_minutes: 0 }, "user1", "ws1");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getById", () => {
    it("should get a focus session by id", async () => {
      const expected = { success: true, data: { id: "1" }, error: null };
      mockRepo.getById.mockResolvedValue(expected);

      const result = await focusSessionService.getById("1");

      expect(result).toEqual(expected);
      expect(mockRepo.getById).toHaveBeenCalledWith("1");
    });
  });

  describe("getAll", () => {
    it("should get all focus sessions with default params", async () => {
      const expected = { success: true, data: [], error: null, count: 0, page: 1, pageSize: 50, totalPages: 0 };
      mockRepo.getAll.mockResolvedValue(expected);

      const result = await focusSessionService.getAll();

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
    it("should update a focus session with valid data", async () => {
      const data = { title: "Updated Session" };
      mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", ...data }, error: null });

      const result = await focusSessionService.update("1", data);

      expect(result.success).toBe(true);
      expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ title: "Updated Session", id: "1" }));
    });

    it("should return validation error for invalid update data", async () => {
      const result = await focusSessionService.update("1", { planned_minutes: "abc" });

      expect(result.success).toBe(false);
      expect(mockRepo.update).not.toHaveBeenCalled();
    });
  });

  describe("archive", () => {
    it("should archive a focus session", async () => {
      mockRepo.softDelete.mockResolvedValue({ success: true, data: { id: "1", deleted_at: "2024-01-01" }, error: null });

      const result = await focusSessionService.archive("1", "user1");

      expect(result.success).toBe(true);
      expect(mockRepo.softDelete).toHaveBeenCalledWith("1", "user1");
    });
  });

  describe("restore", () => {
    it("should restore a focus session", async () => {
      mockRepo.restore.mockResolvedValue({ success: true, data: { id: "1", deleted_at: null }, error: null });

      const result = await focusSessionService.restore("1");

      expect(result.success).toBe(true);
      expect(mockRepo.restore).toHaveBeenCalledWith("1");
    });
  });

  describe("delete", () => {
    it("should hard delete a focus session", async () => {
      mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

      const result = await focusSessionService.delete("1");

      expect(result.success).toBe(true);
      expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
    });
  });
});

describe("focusBlockService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new FocusBlockRepository();
  });

  it("should create a focus block with valid data", async () => {
    mockRepo.create.mockResolvedValue({ success: true, data: { id: "1", ...validFocusBlockData, user_id: "user1", workspace_id: "ws1" }, error: null });

    const result = await focusBlockService.create(validFocusBlockData, "user1", "ws1");

    expect(result.success).toBe(true);
    expect(mockRepo.create).toHaveBeenCalledWith({ ...validFocusBlockData, user_id: "user1", workspace_id: "ws1" });
  });

  it("should return validation error for invalid focus block data", async () => {
    const result = await focusBlockService.create({ block_date: "2024-01-01" }, "user1", "ws1");

    expect(result.success).toBe(false);
    expect(mockRepo.create).not.toHaveBeenCalled();
  });

  it("should get a focus block by id", async () => {
    mockRepo.getById.mockResolvedValue({ success: true, data: { id: "1" }, error: null });

    const result = await focusBlockService.getById("1");

    expect(result.success).toBe(true);
    expect(mockRepo.getById).toHaveBeenCalledWith("1");
  });

  it("should update a focus block", async () => {
    mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", title: "Updated" }, error: null });

    const result = await focusBlockService.update("1", { title: "Updated" });

    expect(result.success).toBe(true);
    expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ title: "Updated", id: "1" }));
  });

  it("should archive a focus block", async () => {
    mockRepo.softDelete.mockResolvedValue({ success: true, data: { id: "1" }, error: null });

    const result = await focusBlockService.archive("1", "user1");

    expect(result.success).toBe(true);
    expect(mockRepo.softDelete).toHaveBeenCalledWith("1", "user1");
  });

  it("should restore a focus block", async () => {
    mockRepo.restore.mockResolvedValue({ success: true, data: { id: "1" }, error: null });

    const result = await focusBlockService.restore("1");

    expect(result.success).toBe(true);
    expect(mockRepo.restore).toHaveBeenCalledWith("1");
  });

  it("should delete a focus block", async () => {
    mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

    const result = await focusBlockService.delete("1");

    expect(result.success).toBe(true);
    expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
  });
});

describe("availabilitySlotService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new AvailabilitySlotRepository();
  });

  it("should create an availability slot with valid data", async () => {
    mockRepo.create.mockResolvedValue({ success: true, data: { id: "1", ...validAvailabilitySlotData, user_id: "user1", workspace_id: "ws1" }, error: null });

    const result = await availabilitySlotService.create(validAvailabilitySlotData, "user1", "ws1");

    expect(result.success).toBe(true);
    expect(mockRepo.create).toHaveBeenCalledWith({ ...validAvailabilitySlotData, user_id: "user1", workspace_id: "ws1" });
  });

  it("should return validation error for invalid availability slot data", async () => {
    const result = await availabilitySlotService.create({ day_of_week: "invalid" }, "user1", "ws1");

    expect(result.success).toBe(false);
    expect(mockRepo.create).not.toHaveBeenCalled();
  });

  it("should update an availability slot", async () => {
    mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", is_available: false }, error: null });

    const result = await availabilitySlotService.update("1", { is_available: false });

    expect(result.success).toBe(true);
    expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ is_available: false, id: "1" }));
  });

  it("should delete an availability slot", async () => {
    mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

    const result = await availabilitySlotService.delete("1");

    expect(result.success).toBe(true);
    expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
  });
});
