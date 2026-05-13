import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type ReactNode,
  type Dispatch,
} from 'react';
import { boardReducer, initialState, type BoardAction } from './boardReducer';
import type { BoardState } from '../types';

const STORAGE_KEY = 'flow-kanban-board-v1';

// ─── Context shape ────────────────────────────────────────────────────────────

interface BoardContextValue {
  state: BoardState;
  dispatch: Dispatch<BoardAction>;
}

const BoardContext = createContext<BoardContextValue | null>(null);

// ─── Lazy initialiser — runs synchronously before any effects ─────────────────

function loadFromStorage(_base: BoardState): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return _base;
    const parsed: BoardState = JSON.parse(raw);
    // Validate shape
    if (
      parsed &&
      typeof parsed.tasks === 'object' &&
      typeof parsed.taskOrder === 'object' &&
      'todo' in parsed.taskOrder &&
      'inprogress' in parsed.taskOrder &&
      'done' in parsed.taskOrder
    ) {
      return parsed;
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return _base;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function BoardProvider({ children }: { children: ReactNode }) {
  // Using the 3-arg form of useReducer: (reducer, initArg, initFn)
  // initFn runs synchronously and returns the initial state,
  // so localStorage is read before any useEffect or render.
  const [state, dispatch] = useReducer(boardReducer, initialState, loadFromStorage);

  // Persist to localStorage on every state change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota exceeded — silently ignore
    }
  }, [state]);

  return (
    <BoardContext.Provider value={{ state, dispatch }}>
      {children}
    </BoardContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useBoardStore(): BoardContextValue {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error('useBoardStore must be used inside <BoardProvider>');
  return ctx;
}
