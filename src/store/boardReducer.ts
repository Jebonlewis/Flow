import { nanoid } from 'nanoid';
import type { BoardState, ColumnId } from '../types';

// ─── Action types ────────────────────────────────────────────────────────────

export type BoardAction =
  | {
      type: 'ADD_TASK';
      payload: { title: string; description: string; columnId: ColumnId };
    }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | { type: 'MOVE_TASK'; payload: { id: string; to: ColumnId } }
  | {
      type: 'REORDER_TASK';
      payload: { id: string; columnId: ColumnId; fromIndex: number; toIndex: number };
    }
  | {
      type: 'MOVE_TASK_BETWEEN';
      payload: { id: string; fromCol: ColumnId; toCol: ColumnId; toIndex: number };
    }
  | { type: 'LOAD_STATE'; payload: BoardState };

// ─── Initial state ────────────────────────────────────────────────────────────

export const initialState: BoardState = {
  tasks: {},
  taskOrder: {
    todo: [],
    inprogress: [],
    done: [],
  },
};

// ─── Reducer ──────────────────────────────────────────────────────────────────

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'LOAD_STATE': {
      return action.payload;
    }

    case 'ADD_TASK': {
      const { title, description, columnId } = action.payload;
      const id = nanoid();
      return {
        tasks: {
          ...state.tasks,
          [id]: { id, title: title.trim(), description: description.trim(), columnId, createdAt: Date.now() },
        },
        taskOrder: {
          ...state.taskOrder,
          [columnId]: [...state.taskOrder[columnId], id],
        },
      };
    }

    case 'DELETE_TASK': {
      const { id } = action.payload;
      const task = state.tasks[id];
      if (!task) return state;

      const { [id]: _removed, ...remainingTasks } = state.tasks;
      return {
        tasks: remainingTasks,
        taskOrder: {
          ...state.taskOrder,
          [task.columnId]: state.taskOrder[task.columnId].filter((tid) => tid !== id),
        },
      };
    }

    case 'MOVE_TASK': {
      // Move via button (append to end of target column)
      const { id, to } = action.payload;
      const task = state.tasks[id];
      if (!task || task.columnId === to) return state;

      return {
        tasks: {
          ...state.tasks,
          [id]: { ...task, columnId: to },
        },
        taskOrder: {
          ...state.taskOrder,
          [task.columnId]: state.taskOrder[task.columnId].filter((tid) => tid !== id),
          [to]: [...state.taskOrder[to], id],
        },
      };
    }

    case 'REORDER_TASK': {
      // Same-column drag-and-drop reorder
      const { columnId, fromIndex, toIndex } = action.payload;
      const order = [...state.taskOrder[columnId]];
      const [moved] = order.splice(fromIndex, 1);
      order.splice(toIndex, 0, moved);
      return {
        ...state,
        taskOrder: { ...state.taskOrder, [columnId]: order },
      };
    }

    case 'MOVE_TASK_BETWEEN': {
      // Cross-column drag-and-drop
      const { id, fromCol, toCol, toIndex } = action.payload;
      const task = state.tasks[id];
      if (!task) return state;

      const fromOrder = state.taskOrder[fromCol].filter((tid) => tid !== id);
      const toOrder = [...state.taskOrder[toCol]];
      toOrder.splice(toIndex, 0, id);

      return {
        tasks: {
          ...state.tasks,
          [id]: { ...task, columnId: toCol },
        },
        taskOrder: {
          ...state.taskOrder,
          [fromCol]: fromOrder,
          [toCol]: toOrder,
        },
      };
    }

    default:
      return state;
  }
}
