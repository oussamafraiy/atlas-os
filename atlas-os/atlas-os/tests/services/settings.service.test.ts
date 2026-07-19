import { describe, it, expect, vi, beforeEach } from "vitest";
import { settingService } from "@/lib/services/settings.service";
import { SettingRepository } from "@/lib/services/repositories/settings.repository";

vi.mock("@/lib/services/repositories/settings.repository", () => {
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
    SettingRepository: class {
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
  key: "theme",
  value: { mode: "dark" },
  workspace_id: null,
};

const validUpdateData = {
  value: { mode: "light" },
};

describe("settingService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new SettingRepository();
  });

  describe("create", () => {
    it("should create a setting with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validCreateData, user_id: "user1" }, error: null };
      mockRepo.create.mockResolvedValue(expected);

      const result = await settingService.create(validCreateData, "user1");

      expect(result).toEqual(expected);
      expect(mockRepo.create).toHaveBeenCalledWith({ ...validCreateData, user_id: "user1" });
    });

    it("should return validation error for invalid data", async () => {
      const result = await settingService.create({ key: "" }, "user1");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getById", () => {
    it("should get a setting by id", async () => {
      const expected = { success: true, data: { id: "1" }, error: null };
      mockRepo.getById.mockResolvedValue(expected);

      const result = await settingService.getById("1");

      expect(result).toEqual(expected);
      expect(mockRepo.getById).toHaveBeenCalledWith("1");
    });
  });

  describe("getAll", () => {
    it("should get all settings with default params", async () => {
      const expected = { success: true, data: [], error: null, count: 0, page: 1, pageSize: 50, totalPages: 0 };
      mockRepo.getAll.mockResolvedValue(expected);

      const result = await settingService.getAll();

      expect(result).toEqual(expected);
      expect(mockRepo.getAll).toHaveBeenCalledWith(
        expect.objectContaining({
          pagination: { page: 1, pageSize: 50 },
        })
      );
    });
  });

  describe("update", () => {
    it("should update a setting with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validUpdateData }, error: null };
      mockRepo.update.mockResolvedValue(expected);

      const result = await settingService.update("1", validUpdateData);

      expect(result).toEqual(expected);
      expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ value: { mode: "light" }, id: "1" }));
    });

    it("should return validation error for invalid update data", async () => {
      const result = await settingService.update("1", { key: 123 });

      expect(result.success).toBe(false);
      expect(mockRepo.update).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("should hard delete a setting", async () => {
      const expected = { success: true, data: undefined, error: null };
      mockRepo.hardDelete.mockResolvedValue(expected);

      const result = await settingService.delete("1");

      expect(result).toEqual(expected);
      expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
    });
  });
});
