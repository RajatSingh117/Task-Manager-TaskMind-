import { clsx } from 'clsx';

const statusConfig = {
  completed: {
    bg: 'bg-emerald-500/15 dark:bg-emerald-500/20',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-300/60 dark:border-emerald-500/40',
    dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]',
  },
  'in progress': {
    bg: 'bg-blue-500/15 dark:bg-blue-500/20',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-300/60 dark:border-blue-500/40',
    dot: 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]',
  },
  pending: {
    bg: 'bg-amber-500/15 dark:bg-amber-500/20',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-300/60 dark:border-amber-500/40',
    dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]',
  },
  todo: {
    bg: 'bg-slate-500/15 dark:bg-slate-500/20',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-300/60 dark:border-slate-500/40',
    dot: 'bg-slate-500',
  },
  review: {
    bg: 'bg-violet-500/15 dark:bg-violet-500/20',
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-300/60 dark:border-violet-500/40',
    dot: 'bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]',
  },
  planning: {
    bg: 'bg-violet-500/15 dark:bg-violet-500/20',
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-300/60 dark:border-violet-500/40',
    dot: 'bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]',
  },
  high: {
    bg: 'bg-red-500/15 dark:bg-red-500/20',
    text: 'text-red-700 dark:text-red-300',
    border: 'border-red-300/60 dark:border-red-500/40',
    dot: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]',
  },
  medium: {
    bg: 'bg-orange-500/15 dark:bg-orange-500/20',
    text: 'text-orange-700 dark:text-orange-300',
    border: 'border-orange-300/60 dark:border-orange-500/40',
    dot: 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]',
  },
  low: {
    bg: 'bg-slate-500/10 dark:bg-slate-500/20',
    text: 'text-slate-600 dark:text-slate-300',
    border: 'border-slate-300/60 dark:border-slate-500/40',
    dot: 'bg-slate-400',
  },
};

export const StatusBadge = ({ status, showDot = true }) => {
  const key = status.toLowerCase();
  const styles = statusConfig[key] || statusConfig.pending;

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border backdrop-blur-sm transition-transform duration-200 hover:scale-105',
        styles.bg,
        styles.text,
        styles.border
      )}
    >
      {showDot && <span className={clsx('h-1.5 w-1.5 rounded-full', styles.dot)} />}
      {status}
    </span>
  );
};
