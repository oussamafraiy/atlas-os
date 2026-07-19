import { describe, it, expect, vi, beforeEach } from "vitest";
import { notificationService } from "@/lib/services/notifications.service";
import { NotificationRepository } from "@/lib/services/repositories/notifications.repository";

vi.mock("@/lib/services/repositories/notifications.repository", () => {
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
    NotificationRepository: class {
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
  type: "info",
  title: "Notification Title",
  body: null,
  data: null,
};

describe("notificationService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new NotificationRepository();
  });

  describe("create", () => {
    it("should create a notification with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validCreateData, user_id: "user1" }, error: null };
      mockRepo.create.mockResolvedValue(expected);

      const result = await notificationService.create(validCreateData, "user1");

      expect(result).toEqual(expected);
      expect(mockRepo.create).toHaveBeenCalledWith({ ...validCreateData, user_id: "user1" });
    });

    it("should return validation error for invalid data", async () => {
      const result = await notificationService.create({ title: "" }, "user1");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getById", () => {
    it("should get a notification by id", async () => {
      const expected = { success: true, data: { id: "1" }, error: null };
      mockRepo.getById.mockResolvedValue(expected);

      const result = await notificationService.getById("1");

      expect(result).toEqual(expected);
      expect(mockRepo.getById).toHaveBeenCalledWith("1");
    });
  });

  describe("getAll", () => {
    it("should get all notifications with default params", async () => {
      const expected = { success: true, data: [], error: null, count: 0, page: 1, pageSize: 50, totalPages: 0 };
      mockRepo.getAll.mockResolvedValue(expected);

      const result = await notificationService.getAll();

      expect(result).toEqual(expected);
      expect(mockRepo.getAll).toHaveBeenCalledWith(
        expect.objectContaining({
          pagination: { page: 1, pageSize: 50 },
        })
      );
    });
  });

  describe("markRead", () => {
    it("should mark a notification as read", async () => {
      const expected = { success: true, data: { id: "1", read_at: expect.any(String) }, error: null };
      mockRepo.update.mockResolvedValue(expected);

      const result = await notificationService.markRead("1");

      expect(result).toEqual(expected);
      expect(mockRepo.update).toHaveBeenCalledWith("1", { read_at: expect.any(String) });
    });
  });

  describe("delete", () => {
    it("should hard delete a notification", async () => {
      const expected = { success: true, data: undefined, error: null };
      mockRepo.hardDelete.mockResolvedValue(expected);

      const result = await notificationService.delete("1");

      expect(result).toEqual(expected);
      expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
    });
  });
});
