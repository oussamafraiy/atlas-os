import { describe, it, expect, vi, beforeEach } from "vitest";
import { useKnowledgeStore } from "@/domains/knowledge/knowledge.store";
import { KnowledgeStatus } from "@/domains/knowledge/knowledge.types";

const mockServiceMutation = vi.fn();
const mockKnowledgeService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
  delete: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/knowledge.service", () => ({
  knowledgeService: mockKnowledgeService,
}));

const mockNoteRow = {
  id: "note-1",
  user_id: "user-1",
  title: "Test Note",
  content: "",
  type: "documentation",
  tags: [],
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
  version: 1,
};

describe("knowledge actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useKnowledgeStore.getState().reset();
  });

  describe("createKnowledgeNote", () => {
    it("calls serviceMutation and adds to store", async () => {
      const { createKnowledgeNote } = await import("@/domains/knowledge/knowledge.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockKnowledgeService.create.mockResolvedValue({ success: true, data: mockNoteRow, error: null });

      const result = await createKnowledgeNote({ title: "Test Note", content: "" });

      expect(mockKnowledgeService.create).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Test Note" }),
        "current-user",
        "default"
      );
      expect(result).toBeDefined();
    });

    it("returns data on success", async () => {
      const { createKnowledgeNote } = await import("@/domains/knowledge/knowledge.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockNoteRow, error: null });

      const result = await createKnowledgeNote({ title: "Test Note", content: "" });

      expect(result).toEqual(mockNoteRow);
    });
  });

  describe("updateKnowledgeNote", () => {
    it("calls serviceMutation and updates store", async () => {
      const { updateKnowledgeNote } = await import("@/domains/knowledge/knowledge.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockKnowledgeService.update.mockResolvedValue({ success: true, data: mockNoteRow, error: null });

      const result = await updateKnowledgeNote({ id: "note-1", title: "Updated" });

      expect(mockKnowledgeService.update).toHaveBeenCalledWith("note-1", { title: "Updated" });
      expect(result).toEqual(mockNoteRow);
    });
  });

  describe("publishKnowledgeNote", () => {
    it("calls serviceMutation with published status", async () => {
      const { publishKnowledgeNote } = await import("@/domains/knowledge/knowledge.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockNoteRow, error: null };
      });
      mockKnowledgeService.update.mockResolvedValue({ success: true, data: mockNoteRow, error: null });

      await publishKnowledgeNote("note-1");

      expect(mockKnowledgeService.update).toHaveBeenCalledWith("note-1", { status: KnowledgeStatus.Published });
    });
  });

  describe("archiveKnowledgeNote", () => {
    it("calls archive and updates store", async () => {
      const { archiveKnowledgeNote } = await import("@/domains/knowledge/knowledge.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockNoteRow, error: null };
      });
      mockKnowledgeService.archive.mockResolvedValue({ success: true, data: mockNoteRow, error: null });

      await archiveKnowledgeNote("note-1");

      expect(mockKnowledgeService.archive).toHaveBeenCalledWith("note-1", "current-user");
    });
  });

  describe("deleteKnowledgeNote", () => {
    it("calls delete and removes from store", async () => {
      const { deleteKnowledgeNote } = await import("@/domains/knowledge/knowledge.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: undefined, error: null };
      });
      mockKnowledgeService.delete.mockResolvedValue({ success: true, data: undefined, error: null });

      await deleteKnowledgeNote("note-1");

      expect(mockKnowledgeService.delete).toHaveBeenCalledWith("note-1");
    });
  });
});
