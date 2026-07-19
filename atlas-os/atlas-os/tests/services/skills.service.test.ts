import { describe, it, expect, vi, beforeEach } from "vitest";
import { skillService, roadmapItemService, practiceSessionService, skillNoteService } from "@/lib/services/skills.service";
import { SkillRepository, SkillRoadmapItemRepository, PracticeSessionRepository, SkillNoteRepository } from "@/lib/services/repositories/skills.repository";

vi.mock("@/lib/services/repositories/skills.repository", () => {
  const skillRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  const roadmapRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  const practiceRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  const skillNoteRepo = {
    create: vi.fn(),
    getById: vi.fn(),
    getAll: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    restore: vi.fn(),
    hardDelete: vi.fn(),
  };
  return {
    SkillRepository: class {
      constructor() {}
      create = skillRepo.create;
      getById = skillRepo.getById;
      getAll = skillRepo.getAll;
      update = skillRepo.update;
      softDelete = skillRepo.softDelete;
      restore = skillRepo.restore;
      hardDelete = skillRepo.hardDelete;
    },
    SkillRoadmapItemRepository: class {
      constructor() {}
      create = roadmapRepo.create;
      getById = roadmapRepo.getById;
      getAll = roadmapRepo.getAll;
      update = roadmapRepo.update;
      softDelete = roadmapRepo.softDelete;
      restore = roadmapRepo.restore;
      hardDelete = roadmapRepo.hardDelete;
    },
    PracticeSessionRepository: class {
      constructor() {}
      create = practiceRepo.create;
      getById = practiceRepo.getById;
      getAll = practiceRepo.getAll;
      update = practiceRepo.update;
      softDelete = practiceRepo.softDelete;
      restore = practiceRepo.restore;
      hardDelete = practiceRepo.hardDelete;
    },
    SkillNoteRepository: class {
      constructor() {}
      create = skillNoteRepo.create;
      getById = skillNoteRepo.getById;
      getAll = skillNoteRepo.getAll;
      update = skillNoteRepo.update;
      softDelete = skillNoteRepo.softDelete;
      restore = skillNoteRepo.restore;
      hardDelete = skillNoteRepo.hardDelete;
    },
  };
});

const validSkillData = {
  name: "TypeScript",
  description: null,
  category: "frontend",
  level: "beginner",
  tags: [],
};

const validRoadmapData = {
  skill_id: "skill1",
  title: "Learn Basics",
  description: null,
};

const validPracticeData = {
  skill_id: "skill1",
  date: "2024-01-01",
  duration: 30,
  notes: "",
  type: "practice",
};

const validSkillNoteData = {
  skill_id: "skill1",
  content: "A useful note about this skill",
};

describe("skillService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new SkillRepository();
  });

  describe("create", () => {
    it("should create a skill with valid data", async () => {
      const expected = { success: true, data: { id: "1", ...validSkillData, user_id: "user1", workspace_id: "ws1" }, error: null };
      mockRepo.create.mockResolvedValue(expected);

      const result = await skillService.create(validSkillData, "user1", "ws1");

      expect(result).toEqual(expected);
      expect(mockRepo.create).toHaveBeenCalledWith({ ...validSkillData, user_id: "user1", workspace_id: "ws1" });
    });

    it("should return validation error for invalid data", async () => {
      const result = await skillService.create({ name: "" }, "user1", "ws1");

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(mockRepo.create).not.toHaveBeenCalled();
    });
  });

  describe("getById", () => {
    it("should get a skill by id", async () => {
      const expected = { success: true, data: { id: "1" }, error: null };
      mockRepo.getById.mockResolvedValue(expected);

      const result = await skillService.getById("1");

      expect(result).toEqual(expected);
      expect(mockRepo.getById).toHaveBeenCalledWith("1");
    });
  });

  describe("getAll", () => {
    it("should get all skills with default params", async () => {
      const expected = { success: true, data: [], error: null, count: 0, page: 1, pageSize: 50, totalPages: 0 };
      mockRepo.getAll.mockResolvedValue(expected);

      const result = await skillService.getAll();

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
    it("should update a skill with valid data", async () => {
      const data = { name: "Advanced TypeScript" };
      mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", ...data }, error: null });

      const result = await skillService.update("1", data);

      expect(result.success).toBe(true);
      expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ name: "Advanced TypeScript", id: "1" }));
    });

    it("should return validation error for invalid update data", async () => {
      const result = await skillService.update("1", { name: 123 });

      expect(result.success).toBe(false);
      expect(mockRepo.update).not.toHaveBeenCalled();
    });
  });

  describe("archive", () => {
    it("should archive a skill", async () => {
      mockRepo.softDelete.mockResolvedValue({ success: true, data: { id: "1", deleted_at: "2024-01-01" }, error: null });

      const result = await skillService.archive("1", "user1");

      expect(result.success).toBe(true);
      expect(mockRepo.softDelete).toHaveBeenCalledWith("1", "user1");
    });
  });

  describe("restore", () => {
    it("should restore a skill", async () => {
      mockRepo.restore.mockResolvedValue({ success: true, data: { id: "1", deleted_at: null }, error: null });

      const result = await skillService.restore("1");

      expect(result.success).toBe(true);
      expect(mockRepo.restore).toHaveBeenCalledWith("1");
    });
  });

  describe("delete", () => {
    it("should hard delete a skill", async () => {
      mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

      const result = await skillService.delete("1");

      expect(result.success).toBe(true);
      expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
    });
  });
});

describe("roadmapItemService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new SkillRoadmapItemRepository();
  });

  it("should create a roadmap item with valid data", async () => {
    mockRepo.create.mockResolvedValue({ success: true, data: { id: "1", ...validRoadmapData }, error: null });

    const result = await roadmapItemService.create(validRoadmapData);

    expect(result.success).toBe(true);
    expect(mockRepo.create).toHaveBeenCalledWith(validRoadmapData);
  });

  it("should return validation error for invalid roadmap item data", async () => {
    const result = await roadmapItemService.create({ skill_id: "skill1" });

    expect(result.success).toBe(false);
    expect(mockRepo.create).not.toHaveBeenCalled();
  });

  it("should update a roadmap item", async () => {
    mockRepo.update.mockResolvedValue({ success: true, data: { id: "1", title: "Updated" }, error: null });

    const result = await roadmapItemService.update("1", { title: "Updated" });

    expect(result.success).toBe(true);
    expect(mockRepo.update).toHaveBeenCalledWith("1", expect.objectContaining({ title: "Updated", id: "1" }));
  });

  it("should delete a roadmap item", async () => {
    mockRepo.hardDelete.mockResolvedValue({ success: true, data: undefined, error: null });

    const result = await roadmapItemService.delete("1");

    expect(result.success).toBe(true);
    expect(mockRepo.hardDelete).toHaveBeenCalledWith("1");
  });
});

describe("practiceSessionService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new PracticeSessionRepository();
  });

  it("should create a practice session with valid data", async () => {
    mockRepo.create.mockResolvedValue({ success: true, data: { id: "1", ...validPracticeData }, error: null });

    const result = await practiceSessionService.create(validPracticeData);

    expect(result.success).toBe(true);
    expect(mockRepo.create).toHaveBeenCalledWith(validPracticeData);
  });

  it("should return validation error for invalid practice session data", async () => {
    const result = await practiceSessionService.create({ skill_id: "skill1" });

    expect(result.success).toBe(false);
    expect(mockRepo.create).not.toHaveBeenCalled();
  });
});

describe("skillNoteService", () => {
  let mockRepo: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo = new SkillNoteRepository();
  });

  it("should create a skill note with valid data", async () => {
    mockRepo.create.mockResolvedValue({ success: true, data: { id: "1", ...validSkillNoteData }, error: null });

    const result = await skillNoteService.create(validSkillNoteData);

    expect(result.success).toBe(true);
    expect(mockRepo.create).toHaveBeenCalledWith(validSkillNoteData);
  });

  it("should return validation error for invalid skill note data", async () => {
    const result = await skillNoteService.create({ skill_id: "skill1" });

    expect(result.success).toBe(false);
    expect(mockRepo.create).not.toHaveBeenCalled();
  });
});
