/**
 * Atlas OS — Base Entity Interface
 *
 * Every domain entity extends this base.
 * Provides consistent id, timestamps, and soft-delete.
 */

export interface Entity {
  /** Unique identifier (ULID) */
  id: string;
  /** ISO 8601 creation timestamp */
  createdAt: string;
  /** ISO 8601 last update timestamp */
  updatedAt: string;
}

/**
 * Soft-deletable entity — adds deletedAt and optional deletedBy.
 */
export interface SoftDeletable {
  /** ISO 8601 deletion timestamp, null if active */
  deletedAt: string | null;
  /** ID of the user who deleted this entity */
  deletedBy: string | null;
}

/**
 * Versioned entity — enables optimistic concurrency control.
 */
export interface Versioned {
  /** Monotonically increasing version number */
  version: number;
}