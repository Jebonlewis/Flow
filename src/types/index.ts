// ──────────────────────────────────────────────
// Core domain types for the Flow Kanban Board
// ──────────────────────────────────────────────

export type ColumnId = 'todo' | 'inprogress' | 'done';

/** A single task card on the board */
export interface Task {
  id: string;
  title: string;
  description: string;
  columnId: ColumnId;
  createdAt: number; // Unix timestamp from Date.now()
}

/** Static column definition (label, accent colour token) */
export interface Column {
  id: ColumnId;
  label: string;
  accentClass: string;       // Tailwind text-colour class for the accent
  borderClass: string;       // Tailwind border-colour class
  bgMutedClass: string;      // Tailwind bg class for the muted badge/header tint
  dotClass: string;          // Tailwind bg class for the status dot
}

/**
 * Board state shape.
 *
 * We use a map (Record<id, Task>) for O(1) lookups and mutations,
 * combined with per-column ordered arrays of IDs that drive rendering order.
 * This avoids repeated array scans when moving tasks.
 */
export interface BoardState {
  tasks: Record<string, Task>;
  taskOrder: Record<ColumnId, string[]>;
}
