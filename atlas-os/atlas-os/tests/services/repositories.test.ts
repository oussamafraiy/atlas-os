import { describe, it, expect } from "vitest";
import { GoalRepository, KeyResultRepository, MilestoneRepository } from "@/lib/services/repositories/goals.repository";
import { TaskRepository } from "@/lib/services/repositories/tasks.repository";
import { ProjectRepository } from "@/lib/services/repositories/projects.repository";
import { CalendarEventRepository } from "@/lib/services/repositories/calendar.repository";
import {
  FocusSessionRepository,
  FocusBlockRepository,
  AvailabilitySlotRepository,
} from "@/lib/services/repositories/focus-sessions.repository";
import { HabitRepository, HabitLogRepository } from "@/lib/services/repositories/habits.repository";
import { JournalEntryRepository } from "@/lib/services/repositories/journal.repository";
import { KnowledgeRepository } from "@/lib/services/repositories/knowledge.repository";
import { NoteRepository } from "@/lib/services/repositories/notes.repository";
import { NotificationRepository } from "@/lib/services/repositories/notifications.repository";
import { ReviewRepository } from "@/lib/services/repositories/reviews.repository";
import { SettingRepository } from "@/lib/services/repositories/settings.repository";
import {
  SkillRepository,
  SkillRoadmapItemRepository,
  PracticeSessionRepository,
  SkillNoteRepository,
} from "@/lib/services/repositories/skills.repository";

const mockSupabase = {};

const repos = [
  { Repo: GoalRepository, tableName: "goals", name: "GoalRepository" },
  { Repo: KeyResultRepository, tableName: "key_results", name: "KeyResultRepository" },
  { Repo: MilestoneRepository, tableName: "milestones", name: "MilestoneRepository" },
  { Repo: TaskRepository, tableName: "tasks", name: "TaskRepository" },
  { Repo: ProjectRepository, tableName: "projects", name: "ProjectRepository" },
  { Repo: CalendarEventRepository, tableName: "calendar_events", name: "CalendarEventRepository" },
  { Repo: FocusSessionRepository, tableName: "focus_sessions", name: "FocusSessionRepository" },
  { Repo: FocusBlockRepository, tableName: "focus_blocks", name: "FocusBlockRepository" },
  { Repo: AvailabilitySlotRepository, tableName: "availability_slots", name: "AvailabilitySlotRepository" },
  { Repo: HabitRepository, tableName: "habits", name: "HabitRepository" },
  { Repo: HabitLogRepository, tableName: "habit_logs", name: "HabitLogRepository" },
  { Repo: JournalEntryRepository, tableName: "journal_entries", name: "JournalEntryRepository" },
  { Repo: KnowledgeRepository, tableName: "knowledge", name: "KnowledgeRepository" },
  { Repo: NoteRepository, tableName: "knowledge_notes", name: "NoteRepository" },
  { Repo: NotificationRepository, tableName: "notifications", name: "NotificationRepository" },
  { Repo: ReviewRepository, tableName: "reviews", name: "ReviewRepository" },
  { Repo: SettingRepository, tableName: "settings", name: "SettingRepository" },
  { Repo: SkillRepository, tableName: "skills", name: "SkillRepository" },
  { Repo: SkillRoadmapItemRepository, tableName: "skill_roadmap_items", name: "SkillRoadmapItemRepository" },
  { Repo: PracticeSessionRepository, tableName: "practice_sessions", name: "PracticeSessionRepository" },
  { Repo: SkillNoteRepository, tableName: "skill_notes", name: "SkillNoteRepository" },
];

describe("repositories", () => {
  for (const { Repo, tableName, name } of repos) {
    it(`${name} has correct table name`, () => {
      const repo = new Repo(mockSupabase as any);
      expect(repo["tableName"]).toBe(tableName);
      expect(repo["selectFields"]).toBe("*");
    });
  }

  it("can instantiate all repositories", () => {
    for (const { Repo } of repos) {
      const repo = new Repo(mockSupabase as any);
      expect(repo).toBeInstanceOf(Repo);
      expect(typeof repo.getById).toBe("function");
      expect(typeof repo.getAll).toBe("function");
      expect(typeof repo.create).toBe("function");
      expect(typeof repo.update).toBe("function");
    }
  });
});
