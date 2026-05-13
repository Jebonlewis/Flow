import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { clsx } from 'clsx';
import { useBoardStore } from '../store/BoardContext';
import { COLUMNS } from '../constants/columns';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import type { Task, ColumnId } from '../types';

export function Board() {
  const { state, dispatch } = useBoardStore();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [overColumnId, setOverColumnId] = useState<ColumnId | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }, // Prevents accidental drags
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = state.tasks[event.active.id as string];
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    if (!over) return;

    // Determine which column we're hovering over
    const overId = over.id as string;
    const overColumnIds = COLUMNS.map((c) => c.id);

    if (overColumnIds.includes(overId as ColumnId)) {
      setOverColumnId(overId as ColumnId);
    } else {
      // Hovering over a task — find its column
      const overTask = state.tasks[overId];
      if (overTask) setOverColumnId(overTask.columnId);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    setOverColumnId(null);

    if (!over || !activeTask) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const columnIds = COLUMNS.map((c) => c.id) as ColumnId[];
    const fromCol = activeTask.columnId;

    if (columnIds.includes(overId as ColumnId)) {
      // Dropped onto a column (empty or otherwise)
      const toCol = overId as ColumnId;
      if (fromCol === toCol) return;
      dispatch({
        type: 'MOVE_TASK_BETWEEN',
        payload: {
          id: activeId,
          fromCol,
          toCol,
          toIndex: state.taskOrder[toCol].length,
        },
      });
    } else {
      // Dropped onto another task
      const overTask = state.tasks[overId];
      if (!overTask) return;

      if (fromCol === overTask.columnId) {
        // Same column — reorder
        const order = state.taskOrder[fromCol];
        const fromIndex = order.indexOf(activeId);
        const toIndex = order.indexOf(overId);
        if (fromIndex !== toIndex) {
          dispatch({
            type: 'REORDER_TASK',
            payload: { id: activeId, columnId: fromCol, fromIndex, toIndex },
          });
        }
      } else {
        // Cross-column move — insert before the over task
        const toCol = overTask.columnId;
        const toIndex = state.taskOrder[toCol].indexOf(overId);
        dispatch({
          type: 'MOVE_TASK_BETWEEN',
          payload: { id: activeId, fromCol, toCol, toIndex },
        });
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div
        className={clsx(
          'grid gap-4 w-full',
          'grid-cols-1 md:grid-cols-3'
        )}
      >
        {COLUMNS.map((col) => {
          const taskIds = state.taskOrder[col.id];
          const tasks = taskIds
            .map((id) => state.tasks[id])
            .filter(Boolean) as Task[];

          return (
            <Column
              key={col.id}
              column={col}
              tasks={tasks}
              isOver={overColumnId === col.id}
            />
          );
        })}
      </div>

      {/* Drag overlay — renders the floating card while dragging */}
      <DragOverlay dropAnimation={{ duration: 200, easing: 'ease-out' }}>
        {activeTask ? (
          <div className="rotate-2 opacity-90 pointer-events-none shadow-2xl shadow-black/50">
            <TaskCard task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
