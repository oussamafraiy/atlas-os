import type { Entity, SoftDeletable, Versioned } from "@/shared/types/entity";

export enum KnowledgeStatus {
  Draft = "draft",
  Published = "published",
  Archived = "archived",
}

export enum KnowledgeCategory {
  Article = "article",
  Documentation = "documentation",
  Guide = "guide",
  Reference = "reference",
  Snippet = "snippet",
  Template = "template",
}

export interface KnowledgeNote extends Entity, SoftDeletable, Versioned {
  userId: string;
  title: string;
  content: string;
  category: KnowledgeCategory;
  status: KnowledgeStatus;
  tags: string[];
  linkedTaskIds: string[];
  linkedProjectIds: string[];
  linkedGoalIds: string[];
}

export interface KnowledgeSummary {
  id: string;
  title: string;
  category: KnowledgeCategory;
  status: KnowledgeStatus;
  tags: string[];
  excerpt: string;
  linkedTaskCount: number;
  linkedProjectCount: number;
  linkedGoalCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeFilters {
  category?: KnowledgeCategory[];
  status?: KnowledgeStatus[];
  tags?: string[];
  search?: string;
}

export type KnowledgeSortField = "createdAt" | "updatedAt" | "title";
export type SortDirection = "asc" | "desc";

export interface KnowledgeSortConfig {
  field: KnowledgeSortField;
  direction: SortDirection;
}
