import type { Entity, SoftDeletable } from "@/shared/types/entity";

export interface CalendarEvent extends Entity, SoftDeletable {
  userId: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string | null;
  category: string | null;
  tags: string[];
  location: string | null;
  url: string | null;
}

export interface EventSummary {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string | null;
  category: string | null;
}

export interface CalendarFilters {
  dateFrom?: string;
  dateTo?: string;
  category?: string[];
  tags?: string[];
  search?: string;
}

export interface CalendarStats {
  total: number;
  today: number;
  upcoming: number;
}
