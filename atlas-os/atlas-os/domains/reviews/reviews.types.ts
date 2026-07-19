import type { Entity, SoftDeletable } from "@/shared/types/entity";

export enum ReviewType {
  Daily = "daily",
  Weekly = "weekly",
  Monthly = "monthly",
  Quarterly = "quarterly",
}

export enum MoodLevel {
  Great = "great",
  Good = "good",
  Neutral = "neutral",
  Bad = "bad",
  Terrible = "terrible",
}

export interface Review extends Entity, SoftDeletable {
  userId: string;
  type: ReviewType;
  periodStart: string;
  periodEnd: string;
  title: string;
  content: string | null;
  wins: string[];
  challenges: string[];
  learnings: string[];
  nextActions: string[];
  mood: MoodLevel | null;
  productivity: number | null;
  isCompleted: boolean;
}

export interface ReviewSummary {
  id: string;
  type: ReviewType;
  periodStart: string;
  periodEnd: string;
  title: string;
  isCompleted: boolean;
  mood: MoodLevel | null;
  productivity: number | null;
  winCount: number;
  createdAt: string;
}

export interface ReviewFilters {
  type?: ReviewType[];
  search?: string;
  isCompleted?: boolean;
}

export type ReviewSortField = "createdAt" | "updatedAt" | "title";
export type SortDirection = "asc" | "desc";

export interface ReviewSortConfig {
  field: ReviewSortField;
  direction: SortDirection;
}
