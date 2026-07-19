import type { Entity, SoftDeletable, Versioned } from "@/shared/types/entity";

export enum KnowledgeType {
  Article = "article",
  Video = "video",
  Book = "book",
  Course = "course",
  Documentation = "documentation",
  Note = "note",
  Podcast = "podcast",
}

export enum KnowledgeStatus {
  Unread = "unread",
  Reading = "reading",
  Completed = "completed",
  Archived = "archived",
}

export enum KnowledgePriority {
  Low = "low",
  Medium = "medium",
  High = "high",
  Critical = "critical",
}

export enum ProficiencyLevel {
  Beginner = "beginner",
  Intermediate = "intermediate",
  Advanced = "advanced",
  Expert = "expert",
}

export interface KnowledgeItem extends Entity, SoftDeletable, Versioned {
  userId: string;
  title: string;
  description: string | null;
  type: KnowledgeType;
  url: string | null;
  tags: string[];
  status: KnowledgeStatus;
  priority: KnowledgePriority;
  progress: number;
  notes: string | null;
  estimatedMinutes: number | null;
  actualMinutes: number | null;
  source: string | null;
  author: string | null;
  skillIds: string[];
  completedAt: string | null;
  sortOrder: number;
}

export interface Skill extends Entity, SoftDeletable, Versioned {
  userId: string;
  name: string;
  description: string | null;
  category: string;
  proficiency: ProficiencyLevel;
  targetProficiency: ProficiencyLevel;
  progress: number;
  tags: string[];
  color: string | null;
  knowledgeItemIds: string[];
  notes: string | null;
  startedAt: string | null;
  completedAt: string | null;
  sortOrder: number;
}

export interface KnowledgeSummary {
  id: string;
  title: string;
  type: KnowledgeType;
  status: KnowledgeStatus;
  priority: KnowledgePriority;
  progress: number;
  tags: string[];
  estimatedMinutes: number | null;
  actualMinutes: number | null;
  source: string | null;
  author: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SkillSummary {
  id: string;
  name: string;
  category: string;
  proficiency: ProficiencyLevel;
  targetProficiency: ProficiencyLevel;
  progress: number;
  tags: string[];
  color: string | null;
  knowledgeItemCount: number;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeFilters {
  type?: KnowledgeType[];
  status?: KnowledgeStatus[];
  priority?: KnowledgePriority[];
  tags?: string[];
  search?: string;
  isUnread?: boolean;
  isOverdue?: boolean;
}

export interface SkillFilters {
  category?: string[];
  proficiency?: ProficiencyLevel[];
  tags?: string[];
  search?: string;
}

export type LearnSortField = "createdAt" | "updatedAt" | "priority" | "progress" | "title";
export type SortDirection = "asc" | "desc";

export interface LearnSortConfig {
  field: LearnSortField;
  direction: SortDirection;
}
