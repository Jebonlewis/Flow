import { useState, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Trash2, ArrowRight, GripVertical, Clock, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import type { Task, ColumnId } from '../types';
import { COLUMN_MAP, OTHER_COLUMNS } from '../constants/columns';
import { useBoardStore } from '../store/BoardContext';

interface TaskCardProps {
  task: Task;
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function TaskCard({ task }: TaskCardProps) {
  const { dispatch } = useBoardStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const column = COLUMN_MAP[task.columnId];
  const otherCols = OTHER_COLUMNS(task.columnId);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleMove = (to: ColumnId) => {
    dispatch({ type: 'MOVE_TASK', payload: { id: task.id, to } });
    setMenuOpen(false);
  };

  const handleDelete = () => {
    if (confirmDelete) {
      dispatch({ type: 'DELETE_TASK', payload: { id: task.id } });
    } else {
      setConfirmDelete(true);
      // Auto-reset confirm after 3 seconds
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };

  // Close menu on outside click
  const handleMenuBlur = (e: React.FocusEvent) => {
    if (!menuRef.current?.contains(e.relatedTarget as Node)) {
      setMenuOpen(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'group relative glass rounded-xl p-4',
        'border transition-all duration-200',
        isDragging
          ? 'opacity-50 border-violet-500/60 shadow-lg shadow-violet-500/20 scale-[1.02]'
          : 'border-white/8 hover:border-white/20 hover:shadow-lg hover:shadow-black/30',
        'animate-slideUp'
      )}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className={clsx(
          'absolute left-2 top-1/2 -translate-y-1/2',
          'opacity-0 group-hover:opacity-100 transition-opacity duration-150',
          'cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400',
          'p-1 rounded'
        )}
        aria-label="Drag to reorder"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </div>

      {/* Card content */}
      <div className="pl-2">
        {/* Column badge */}
        <div className="flex items-center justify-between mb-2">
          <span
            className={clsx(
              'inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest',
              column.accentClass
            )}
          >
            <span className={clsx('w-1.5 h-1.5 rounded-full', column.dotClass)} />
            {column.label}
          </span>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            {/* Move dropdown */}
            <div ref={menuRef} className="relative" onBlur={handleMenuBlur}>
              <button
                id={`move-btn-${task.id}`}
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="true"
                aria-expanded={menuOpen}
                aria-label="Move task to another column"
                className={clsx(
                  'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium',
                  'text-slate-400 hover:text-slate-200 hover:bg-white/10',
                  'transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-violet-500'
                )}
              >
                <ArrowRight className="w-3 h-3" />
                Move
                <ChevronDown className={clsx('w-3 h-3 transition-transform duration-150', menuOpen && 'rotate-180')} />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className={clsx(
                    'absolute right-0 top-full mt-1 z-20',
                    'glass-raised rounded-xl border border-white/10 shadow-xl shadow-black/40',
                    'min-w-[140px] py-1 animate-scaleIn'
                  )}
                >
                  {otherCols.map((col) => (
                    <button
                      key={col.id}
                      id={`move-to-${col.id}-${task.id}`}
                      role="menuitem"
                      onClick={() => handleMove(col.id)}
                      className={clsx(
                        'w-full flex items-center gap-2 px-3 py-2 text-sm',
                        'hover:bg-white/10 transition-colors duration-100',
                        'focus:outline-none focus:bg-white/10',
                        col.accentClass
                      )}
                    >
                      <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', col.dotClass)} />
                      {col.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Delete */}
            <button
              id={`delete-btn-${task.id}`}
              onClick={handleDelete}
              aria-label={confirmDelete ? 'Confirm delete' : 'Delete task'}
              className={clsx(
                'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium',
                'transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-red-500',
                confirmDelete
                  ? 'text-red-400 bg-red-500/15 hover:bg-red-500/25'
                  : 'text-slate-400 hover:text-red-400 hover:bg-red-500/10'
              )}
            >
              <Trash2 className="w-3 h-3" />
              {confirmDelete ? 'Confirm' : 'Delete'}
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-slate-100 leading-snug mb-1 line-clamp-2">
          {task.title}
        </h3>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-slate-500 leading-relaxed line-clamp-3 mb-3">
            {task.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 mt-2">
          <Clock className="w-3 h-3" />
          {formatDate(task.createdAt)}
        </div>
      </div>
    </div>
  );
}
