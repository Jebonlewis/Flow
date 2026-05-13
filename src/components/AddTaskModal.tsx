import { useState, useEffect, useRef, type FormEvent } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import type { ColumnId } from '../types';
import { COLUMNS } from '../constants/columns';

interface AddTaskModalProps {
  defaultColumnId: ColumnId;
  onAdd: (title: string, description: string, columnId: ColumnId) => void;
  onClose: () => void;
}

export function AddTaskModal({ defaultColumnId, onAdd, onClose }: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [columnId, setColumnId] = useState<ColumnId>(defaultColumnId);
  const [titleError, setTitleError] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  const titleRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Animate in on mount
  useEffect(() => {
    requestAnimationFrame(() => setIsVisible(true));
    titleRef.current?.focus();
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Trap focus within modal
  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;
    const focusable = modal.querySelectorAll<HTMLElement>(
      'button, input, textarea, select, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    modal.addEventListener('keydown', handler);
    return () => modal.removeEventListener('keydown', handler);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 150);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError('Title is required');
      titleRef.current?.focus();
      return;
    }
    onAdd(title, description, columnId);
    handleClose();
  };

  const column = COLUMNS.find((c) => c.id === columnId)!;

  return (
    // Backdrop
    <div
      className={clsx(
        'fixed inset-0 z-50 flex items-center justify-center p-4',
        'transition-opacity duration-150',
        isVisible ? 'opacity-100' : 'opacity-0'
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={modalRef}
        className={clsx(
          'relative w-full max-w-md glass-raised rounded-2xl shadow-2xl',
          'border border-white/10 p-6',
          'transition-transform duration-150',
          isVisible ? 'scale-100' : 'scale-95'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2
            id="modal-title"
            className="text-lg font-semibold text-slate-100 flex items-center gap-2"
          >
            <span className="w-7 h-7 rounded-lg bg-violet-500/20 flex items-center justify-center">
              <Plus className="w-4 h-4 text-violet-400" />
            </span>
            New Task
          </h2>
          <button
            id="modal-close-btn"
            onClick={handleClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-100 hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Column selector */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide">
              Column
            </label>
            <div className="flex gap-2">
              {COLUMNS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  id={`column-select-${col.id}`}
                  onClick={() => setColumnId(col.id)}
                  className={clsx(
                    'flex-1 py-1.5 px-2 rounded-lg text-xs font-medium transition-all duration-150',
                    'border focus:outline-none focus:ring-2 focus:ring-violet-500',
                    columnId === col.id
                      ? [col.bgMutedClass, col.borderClass, col.accentClass]
                      : 'border-white/10 text-slate-500 hover:text-slate-300 hover:border-white/20 bg-white/5'
                  )}
                >
                  {col.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide"
            >
              Title <span className="text-red-400">*</span>
            </label>
            <input
              ref={titleRef}
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (e.target.value.trim()) setTitleError('');
              }}
              placeholder="What needs to be done?"
              maxLength={100}
              aria-describedby={titleError ? 'title-error' : undefined}
              aria-invalid={!!titleError}
              className={clsx(
                'w-full bg-white/5 border rounded-xl px-4 py-3 text-sm text-slate-100',
                'placeholder:text-slate-600 transition-colors duration-150',
                'focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent',
                titleError ? 'border-red-500/60' : 'border-white/10 hover:border-white/20'
              )}
            />
            {titleError && (
              <p
                id="title-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400"
              >
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {titleError}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wide"
            >
              Description{' '}
              <span className="text-slate-600 normal-case font-normal">(optional)</span>
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details..."
              rows={3}
              maxLength={500}
              className={clsx(
                'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-100',
                'placeholder:text-slate-600 transition-colors duration-150 resize-none',
                'focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent',
                'hover:border-white/20'
              )}
            />
            <p className="text-right text-xs text-slate-600 mt-1">
              {description.length}/500
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              id="modal-cancel-btn"
              onClick={handleClose}
              className={clsx(
                'flex-1 py-2.5 px-4 rounded-xl text-sm font-medium',
                'border border-white/10 text-slate-400 hover:text-slate-200 hover:border-white/20',
                'bg-white/5 hover:bg-white/10 transition-all duration-150',
                'focus:outline-none focus:ring-2 focus:ring-violet-500'
              )}
            >
              Cancel
            </button>
            <button
              type="submit"
              id="modal-submit-btn"
              className={clsx(
                'flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold',
                column.accentClass,
                column.bgMutedClass,
                'border', column.borderClass,
                'hover:brightness-125 transition-all duration-150',
                'focus:outline-none focus:ring-2 focus:ring-violet-500',
                'flex items-center justify-center gap-2'
              )}
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
