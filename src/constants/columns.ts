import type { Column, ColumnId } from '../types';

/** Static column definitions — order matters for rendering */
export const COLUMNS: Column[] = [
  {
    id: 'todo',
    label: 'To Do',
    accentClass: 'text-violet-400',
    borderClass: 'border-violet-500/40',
    bgMutedClass: 'bg-violet-500/10',
    dotClass: 'bg-violet-400',
  },
  {
    id: 'inprogress',
    label: 'In Progress',
    accentClass: 'text-amber-400',
    borderClass: 'border-amber-500/40',
    bgMutedClass: 'bg-amber-500/10',
    dotClass: 'bg-amber-400',
  },
  {
    id: 'done',
    label: 'Done',
    accentClass: 'text-emerald-400',
    borderClass: 'border-emerald-500/40',
    bgMutedClass: 'bg-emerald-500/10',
    dotClass: 'bg-emerald-400',
  },
];

export const COLUMN_MAP: Record<ColumnId, Column> = Object.fromEntries(
  COLUMNS.map((c) => [c.id, c])
) as Record<ColumnId, Column>;

export const OTHER_COLUMNS = (currentId: ColumnId): Column[] =>
  COLUMNS.filter((c) => c.id !== currentId);
