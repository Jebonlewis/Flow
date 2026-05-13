import { Plus } from 'lucide-react';
import { useState } from 'react';
import { BoardProvider } from './store/BoardContext';
import { Board } from './components/Board';
import { AddTaskModal } from './components/AddTaskModal';
import { useBoardStore } from './store/BoardContext';
import { clsx } from 'clsx';

function AppHeader() {
  const { dispatch, state } = useBoardStore();
  const [showModal, setShowModal] = useState(false);

  const totalTasks = Object.keys(state.tasks).length;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/8">
        <div className="absolute inset-0 bg-[#0d0d1a]/80 backdrop-blur-xl" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
                <path d="M4 4h4v4H4V4zm0 6h4v4H4v-4zm0 6h4v4H4v-4zm6-12h4v4h-4V4zm0 6h4v4h-4v-4zm0 6h4v4h-4v-4zm6-12h4v4h-4V4zm0 6h4v4h-4v-4z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent leading-none">
                Flow
              </h1>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                {totalTasks} {totalTasks === 1 ? 'task' : 'tasks'} total
              </p>
            </div>
          </div>

          {/* Add Task CTA */}
          <button
            id="header-add-task-btn"
            onClick={() => setShowModal(true)}
            className={clsx(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold',
              'bg-gradient-to-r from-violet-600 to-indigo-600 text-white',
              'hover:from-violet-500 hover:to-indigo-500',
              'shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40',
              'transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0',
              'focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-[#0d0d1a]'
            )}
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Task</span>
          </button>
        </div>
      </header>

      {showModal && (
        <AddTaskModal
          defaultColumnId="todo"
          onAdd={(title, description, columnId) => {
            dispatch({ type: 'ADD_TASK', payload: { title, description, columnId } });
          }}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}

function App() {
  return (
    <BoardProvider>
      <div className="flex flex-col min-h-screen bg-[#0d0d1a]">
        {/* Ambient background orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-violet-600/8 blur-[120px]" />
          <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] rounded-full bg-indigo-600/8 blur-[120px]" />
          <div className="absolute -bottom-40 left-1/3 w-[400px] h-[400px] rounded-full bg-emerald-600/6 blur-[120px]" />
        </div>

        <AppHeader />

        {/* Main board area */}
        <main className="relative flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          {/* Subtitle */}
          <div className="mb-8">
            <p className="text-sm text-slate-500 font-medium">
              Drag and drop tasks between columns, or use the{' '}
              <span className="text-slate-400">Move</span> button on each card.
            </p>
          </div>

          <Board />
        </main>

        {/* Footer */}
        <footer className="relative border-t border-white/5 py-4 text-center">
          <p className="text-xs text-slate-700">
            Flow Kanban — state persisted in localStorage
          </p>
        </footer>
      </div>
    </BoardProvider>
  );
}

export default App;
