import { describe, it, expect, vi, beforeEach } from "vitest";
import { useCalendarStore } from "@/domains/calendar/calendar.store";
import type { CalendarEvent } from "@/domains/calendar/calendar.types";

const mockServiceMutation = vi.fn();
const mockCalendarService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/calendar.service", () => ({
  calendarService: mockCalendarService,
}));

const mockEvent: CalendarEvent = {
  id: "event-1",
  userId: "user-1",
  title: "Test Event",
  description: null,
  startTime: "2024-01-01T09:00:00.000Z",
  endTime: "2024-01-01T10:00:00.000Z",
  allDay: false,
  color: null,
  category: null,
  tags: [],
  location: null,
  url: null,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  deletedAt: null,
  deletedBy: null,
};

const mockEventRow = {
  id: "event-1",
  user_id: "user-1",
  title: "Test Event",
  description: null,
  start_time: "2024-01-01T09:00:00.000Z",
  end_time: "2024-01-01T10:00:00.000Z",
  all_day: false,
  color: null,
  category: null,
  tags: [],
  location: null,
  url: null,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
};

describe("calendar actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useCalendarStore.getState().reset();
    useCalendarStore.getState().addEvent(mockEvent);
  });

  describe("createCalendarEvent", () => {
    it("validates and calls serviceMutation", async () => {
      const { createCalendarEvent } = await import("@/domains/calendar/calendar.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockEventRow, error: null });

      const result = await createCalendarEvent({
        title: "Test Event",
        startTime: "2024-01-01T09:00:00.000Z",
        endTime: "2024-01-01T10:00:00.000Z",
      });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function) })
      );
      expect(result).toBeDefined();
      expect(result?.title).toBe("Test Event");
    });

    it("adds event to store on success", async () => {
      const { createCalendarEvent } = await import("@/domains/calendar/calendar.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockCalendarService.create.mockResolvedValue({ success: true, data: mockEventRow, error: null });

      await createCalendarEvent({
        title: "Test Event",
        startTime: "2024-01-01T09:00:00.000Z",
        endTime: "2024-01-01T10:00:00.000Z",
      });

      expect(useCalendarStore.getState().events["event-1"]).toBeDefined();
    });

    it("returns null on failure", async () => {
      const { createCalendarEvent } = await import("@/domains/calendar/calendar.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await createCalendarEvent({
        title: "Test Event",
        startTime: "2024-01-01T09:00:00.000Z",
        endTime: "2024-01-01T10:00:00.000Z",
      });

      expect(result).toBeNull();
    });
  });

  describe("updateCalendarEvent", () => {
    it("validates and calls serviceMutation", async () => {
      const { updateCalendarEvent } = await import("@/domains/calendar/calendar.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockEventRow, error: null });

      const result = await updateCalendarEvent({ id: "event-1", title: "Updated" });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function) })
      );
      expect(result?.title).toBe("Test Event");
    });

    it("returns null if event not in store", async () => {
      const { updateCalendarEvent } = await import("@/domains/calendar/calendar.actions");

      const result = await updateCalendarEvent({ id: "nonexistent", title: "Updated" });

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });

    it("returns null on failure", async () => {
      const { updateCalendarEvent } = await import("@/domains/calendar/calendar.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await updateCalendarEvent({ id: "event-1", title: "Updated" });

      expect(result).toBeNull();
    });
  });

  describe("deleteCalendarEvent", () => {
    it("calls archive and removes from store", async () => {
      const { deleteCalendarEvent } = await import("@/domains/calendar/calendar.actions");
      mockCalendarService.archive.mockResolvedValue({ success: true, data: mockEventRow, error: null });

      await deleteCalendarEvent("event-1");

      expect(mockCalendarService.archive).toHaveBeenCalledWith("event-1", "current-user");
      expect(useCalendarStore.getState().events["event-1"]).toBeUndefined();
    });
  });

  describe("mapCalendarEvent camelCase fallback", () => {
    it("maps a camelCase row using the nullish fallback", async () => {
      const { createCalendarEvent } = await import("@/domains/calendar/calendar.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      const camelRow = {
        id: "event-2",
        userId: "user-1",
        title: "Camel Event",
        description: null,
        startTime: "2024-01-01T09:00:00.000Z",
        endTime: "2024-01-01T10:00:00.000Z",
        allDay: false,
        color: null,
        category: null,
        tags: [],
        location: null,
        url: null,
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        deletedAt: null,
        deletedBy: null,
      };
      mockCalendarService.create.mockResolvedValue({ success: true, data: camelRow, error: null });

      const result = await createCalendarEvent({
        title: "Camel Event",
        startTime: "2024-01-01T09:00:00.000Z",
        endTime: "2024-01-01T10:00:00.000Z",
      });

      expect(result?.startTime).toBe("2024-01-01T09:00:00.000Z");
      expect(result?.userId).toBe("user-1");
    });
  });
});
