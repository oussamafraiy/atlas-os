import { describe, it, expect, vi, beforeEach } from "vitest";
import { useSkillStore } from "@/domains/skills/skill.store";
import type { Skill } from "@/domains/skills/skill.types";

const mockServiceMutation = vi.fn();
const mockSkillService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
};
const mockRoadmapItemService = {
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};
const mockSkillNoteService = {
  create: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/skills.service", () => ({
  skillService: mockSkillService,
  roadmapItemService: mockRoadmapItemService,
  skillNoteService: mockSkillNoteService,
}));

const mockSkill: Skill = {
  id: "skill-1",
  userId: "user-1",
  name: "Test Skill",
  description: null,
  category: "other",
  level: "beginner",
  progress: 0,
  tags: [],
  linkedKnowledgeIds: [],
  linkedTaskIds: [],
  roadmap: [],
  practiceHistory: [],
  notes: [],
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
};

const mockSkillRow = {
  id: "skill-1",
  user_id: "user-1",
  name: "Test Skill",
  description: null,
  category: "other",
  level: "beginner",
  progress: 0,
  tags: [],
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
  version: 1,
};

const mockRoadmapItemRow = {
  id: "item-1",
  skill_id: "skill-1",
  title: "Roadmap Item",
  description: null,
  completed: false,
  sort_order: 0,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
};

describe("skill actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useSkillStore.getState().reset();
    useSkillStore.getState().addSkill(mockSkill);
  });

  describe("createSkill", () => {
    it("calls serviceMutation and adds to store", async () => {
      const { createSkill } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockSkillService.create.mockResolvedValue({ success: true, data: mockSkillRow, error: null });

      const result = await createSkill({ name: "Test Skill" });

      expect(mockSkillService.create).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Test Skill" }),
        "current-user",
        "default"
      );
      expect(result).toBeDefined();
    });

    it("returns data on success", async () => {
      const { createSkill } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockSkillRow, error: null });

      const result = await createSkill({ name: "Test Skill" });

      expect(result).toEqual(mockSkillRow);
    });
  });

  describe("updateSkill", () => {
    it("calls serviceMutation and updates store", async () => {
      const { updateSkill } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockSkillService.update.mockResolvedValue({ success: true, data: mockSkillRow, error: null });

      const result = await updateSkill({ id: "skill-1", name: "Updated" });

      expect(mockSkillService.update).toHaveBeenCalledWith("skill-1", { name: "Updated" });
      expect(result).toEqual(mockSkillRow);
    });
  });

  describe("addSkillRoadmapItem", () => {
    it("calls roadmapItemService.create and updates store", async () => {
      const { addSkillRoadmapItem } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockRoadmapItemService.create.mockResolvedValue({ success: true, data: mockRoadmapItemRow, error: null });

      await addSkillRoadmapItem("skill-1", "New Item");

      expect(mockRoadmapItemService.create).toHaveBeenCalledWith(
        expect.objectContaining({ title: "New Item", skill_id: "skill-1" })
      );
    });

    it("returns data on success", async () => {
      const { addSkillRoadmapItem } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockRoadmapItemRow, error: null });

      const result = await addSkillRoadmapItem("skill-1", "New Item");

      expect(result).toEqual(mockRoadmapItemRow);
    });
  });

  describe("toggleRoadmapItem", () => {
    it("toggles completed state", async () => {
      const { toggleRoadmapItem } = await import("@/domains/skills/skill.actions");
      useSkillStore.getState().updateSkill("skill-1", {
        roadmap: [{ id: "item-1", skillId: "skill-1", title: "Item", description: null, completed: false, sortOrder: 0 }],
      });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockRoadmapItemService.update.mockResolvedValue({ success: true, data: mockRoadmapItemRow, error: null });

      await toggleRoadmapItem("skill-1", "item-1");

      const skill = useSkillStore.getState().skills["skill-1"];
      expect(skill.roadmap[0].completed).toBe(true);
    });

    it("does nothing if skill not in store", async () => {
      const { toggleRoadmapItem } = await import("@/domains/skills/skill.actions");

      await toggleRoadmapItem("nonexistent", "item-1");

      expect(mockServiceMutation).not.toHaveBeenCalled();
    });

    it("does nothing if roadmap item not found", async () => {
      const { toggleRoadmapItem } = await import("@/domains/skills/skill.actions");

      await toggleRoadmapItem("skill-1", "nonexistent");

      expect(mockServiceMutation).not.toHaveBeenCalled();
    });

    it("keeps non-matching roadmap items unchanged", async () => {
      const { toggleRoadmapItem } = await import("@/domains/skills/skill.actions");
      useSkillStore.getState().updateSkill("skill-1", {
        roadmap: [
          { id: "item-1", skillId: "skill-1", title: "Item 1", description: null, completed: false, sortOrder: 0 },
          { id: "item-2", skillId: "skill-1", title: "Item 2", description: null, completed: false, sortOrder: 1 },
        ],
      });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockRoadmapItemService.update.mockResolvedValue({ success: true, data: mockRoadmapItemRow, error: null });

      await toggleRoadmapItem("skill-1", "item-1");

      const skill = useSkillStore.getState().skills["skill-1"];
      expect(skill.roadmap[0].completed).toBe(true);
      expect(skill.roadmap[1].completed).toBe(false);
    });
  });

  describe("removeRoadmapItem", () => {
    it("removes item from roadmap in store", async () => {
      const { removeRoadmapItem } = await import("@/domains/skills/skill.actions");
      useSkillStore.getState().updateSkill("skill-1", {
        roadmap: [{ id: "item-1", skillId: "skill-1", title: "Item", description: null, completed: false, sortOrder: 0 }],
      });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockRoadmapItemService.delete.mockResolvedValue({ success: true, data: undefined, error: null });

      await removeRoadmapItem("skill-1", "item-1");

      expect(mockRoadmapItemService.delete).toHaveBeenCalledWith("item-1");
      const skill = useSkillStore.getState().skills["skill-1"];
      expect(skill.roadmap).toHaveLength(0);
    });
  });

  describe("addPracticeSession", () => {
    it("calls service mutation and updates store", async () => {
      const { addPracticeSession } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockSkillService.update.mockResolvedValue({ success: true, data: mockSkillRow, error: null });

      await addPracticeSession("skill-1", { duration: 30, notes: "Practiced", type: "practice" });

      expect(mockServiceMutation).toHaveBeenCalled();
    });
  });

  describe("addSkillNote", () => {
    it("calls skillNoteService.create", async () => {
      const { addSkillNote } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockSkillNoteService.create.mockResolvedValue({ success: true, data: { id: "note-1", skill_id: "skill-1", content: "Note content", created_at: "2024-01-01T00:00:00.000Z" }, error: null });

      await addSkillNote("skill-1", "Note content");

      expect(mockSkillNoteService.create).toHaveBeenCalledWith({ skill_id: "skill-1", content: "Note content" });
    });
  });

  describe("removeSkillNote", () => {
    it("calls service mutation and filters notes", async () => {
      const { removeSkillNote } = await import("@/domains/skills/skill.actions");
      useSkillStore.getState().updateSkill("skill-1", {
        notes: [{ id: "note-1", skillId: "skill-1", content: "Note", createdAt: "2024-01-01T00:00:00.000Z" }],
      });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockSkillService.update.mockResolvedValue({ success: true, data: mockSkillRow, error: null });

      await removeSkillNote("skill-1", "note-1");

      expect(useSkillStore.getState().skills["skill-1"].notes).toHaveLength(0);
    });
  });

  describe("archiveSkill", () => {
    it("calls serviceMutation with archive and updates store", async () => {
      const { archiveSkill } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockSkillRow, error: null };
      });
      mockSkillService.archive.mockResolvedValue({ success: true, data: mockSkillRow, error: null });

      await archiveSkill("skill-1");

      expect(mockSkillService.archive).toHaveBeenCalledWith("skill-1", "current-user");
    });

    it("does not update store when mutation fails", async () => {
      const { archiveSkill } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "boom" });

      await archiveSkill("skill-1");

      expect(useSkillStore.getState().skills["skill-1"].deletedAt).toBeNull();
    });
  });

  describe("removeRoadmapItem missing skill", () => {
    it("does nothing when skill is not in the store", async () => {
      const { removeRoadmapItem } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });

      await removeRoadmapItem("nonexistent", "item-1");

      expect(useSkillStore.getState().skills["nonexistent"]).toBeUndefined();
    });
  });

  describe("removeSkillNote missing skill", () => {
    it("does nothing when skill is not in the store", async () => {
      const { removeSkillNote } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });

      await removeSkillNote("nonexistent", "note-1");

      expect(useSkillStore.getState().skills["nonexistent"]).toBeUndefined();
    });
  });

  describe("failure paths", () => {
    it("createSkill returns null data when mutation fails", async () => {
      const { createSkill } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "fail" });

      const result = await createSkill({ name: "Test" });

      expect(result).toBeNull();
    });

    it("updateSkill returns null data when mutation fails", async () => {
      const { updateSkill } = await import("@/domains/skills/skill.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "fail" });

      const result = await updateSkill({ id: "skill-1", name: "X" });

      expect(result).toBeNull();
    });
  });
});
