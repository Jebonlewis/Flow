import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, ListTodo, Loader2, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';
import type { Column as ColumnType, Task } from '../types';
import { TaskCard } from './TaskCard';
import { EmptyState } from './EmptyState';
import { AddTaskModal } from './AddTaskModal';
import { useBoardStore } from '../store/BoardContext';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  isOver: boolean;
}

const COLUMN_ICONS = {
  todo: <ListTodo className="w-5 h-5" />,
  inprogress: <Loader2 className="w-5 h-5" />,
  done: <CheckCircle2 className="w-5 h-5" />,
};

export function Column({ column, tasks, isOver }: ColumnProps) {
  const { dispatch } = useBoardStore();
  const [showModal, setShowModal] = useState(false);

  const { setNodeRef } = useDroppable({ id: column.id });

  const handleAdd = (title: string, description: string) => {
    dispatch({
      type: 'ADD_TASK',
      payload: { title, description, columnId: column.id },
    });
  };

  return (
    <>
      <div className="flex flex-col w-full min-w-0">
        {/* Column header */}
        <div
          className={clsx(
            'flex items-center justify-between px-4 py-3 rounded-t-2xl',
            'border-t border-l border-r',
            column.borderClass,
            column.bgMutedClass
          )}
        >
          <div className="flex items-center gap-2.5">
            <span className={clsx('flex-shrink-0', column.accentClass)}>
              {COLUMN_ICONS[column.id]}
            </span>
            <h2 className={clsx('font-semibold text-sm', column.accentClass)}>
              {column.label}
            </h2>
            {/* Task count badge */}
            <span
              className={clsx(
                'inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5',
                'rounded-full text-[11px] font-bold',
                column.bgMutedClass, column.accentClass,
                'border', column.borderClass
              )}
              aria-label={`${tasks.length} tasks`}
            >
              {tasks.length}
            </span>
          </div>

          <button
            id={`add-task-btn-${column.id}`}
            onClick={() => setShowModal(true)}
            aria-label={`Add task to ${column.label}`}
            className={clsx(
              'w-7 h-7 rounded-lg flex items-center justify-center',
              'transition-all duration-150',
              'text-slate-500 hover:text-slate-200 hover:bg-white/10',
              'focus:outline-none focus:ring-2 focus:ring-violet-500'
            )}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Drop zone */}
        <div
          ref={setNodeRef}
          className={clsx(
            'flex-1 flex flex-col',
            'border-l border-r border-b rounded-b-2xl',
            'transition-all duration-200 p-3 gap-2.5',
            isOver
              ? [column.borderClass, column.bgMutedClass]
              : 'border-white/8 bg-white/[0.02]',
            'min-h-[400px]'
          )}
        >
          {tasks.length === 0 ? (
            <EmptyState
              icon={COLUMN_ICONS[column.id]}
              label={column.label}
              colorClass={column.accentClass}
            />
          ) : (
            <SortableContext
              items={tasks.map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              {tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </SortableContext>
          )}
        </div>
      </div>

      {showModal && (
        <AddTaskModal
          defaultColumnId={column.id}
          onAdd={handleAdd}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
