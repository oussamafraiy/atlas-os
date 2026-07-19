import type { Entity, SoftDeletable, Versioned } from "@/shared/types/entity";

export enum SkillLevel {
  Beginner = "beginner",
  Intermediate = "intermediate",
  Advanced = "advanced",
  Expert = "expert",
  Master = "master",
}

export enum SkillCategory {
  Frontend = "frontend",
  Backend = "backend",
  DevOps = "devops",
  Design = "design",
  Data = "data",
  Mobile = "mobile",
  AI = "ai",
  Other = "other",
}

export interface SkillRoadmapItem {
  id: string;
  skillId: string;
  title: string;
  description: string | null;
  completed: boolean;
  sortOrder: number;
}

export interface PracticeSession {
  id: string;
  skillId: string;
  date: string;
  duration: number;
  notes: string;
  type: "practice" | "study" | "project" | "course";
}

export interface SkillNote {
  id: string;
  skillId: string;
  content: string;
  createdAt: string;
}

export interface Skill extends Entity, SoftDeletable, Versioned {
  userId: string;
  name: string;
  description: string | null;
  category: SkillCategory;
  level: SkillLevel;
  progress: number;
  tags: string[];
  linkedKnowledgeIds: string[];
  linkedTaskIds: string[];
  roadmap: SkillRoadmapItem[];
  practiceHistory: PracticeSession[];
  notes: SkillNote[];
}

export interface SkillSummary {
  id: string;
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  progress: number;
  tags: string[];
  roadmapCompleted: number;
  roadmapTotal: number;
  practiceCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SkillFilters {
  category?: SkillCategory[];
  level?: SkillLevel[];
  tags?: string[];
  search?: string;
}

export type SkillSortField = "createdAt" | "updatedAt" | "name" | "progress";
export type SortDirection = "asc" | "desc";

export interface SkillSortConfig {
  field: SkillSortField;
  direction: SortDirection;
}
