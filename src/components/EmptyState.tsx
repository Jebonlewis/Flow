import { type ReactNode } from 'react';
import { clsx } from 'clsx';

interface EmptyStateProps {
  icon: ReactNode;
  label: string;
  colorClass: string; // e.g. 'text-violet-400'
}

export function EmptyState({ icon, label, colorClass }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-4 animate-fadeIn">
      <div
        className={clsx(
          'w-14 h-14 rounded-2xl flex items-center justify-center',
          'bg-white/5 border border-white/10',
          colorClass
        )}
      >
        {icon}
      </div>
      <p className="text-sm text-slate-500 text-center font-medium">
        No tasks in this column
      </p>
      <p className="text-xs text-slate-600 text-center">
        Add a task to get started
      </p>
    </div>
  );
}
