import { motion } from 'framer-motion';
import { Calendar, Pencil, ChevronRight, FolderKanban } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { useUsers } from '../context/UserContext';
import { UserAvatar } from './UserAvatar';
import { cn } from '../lib/cn';

export const TaskCard = ({ task, onEdit, onSelect, project, index = 0 }) => {
  const { getUserById } = useUsers();
  const assignee = getUserById(task.assigneeId);
  const progress = task.progress ?? 0;
  const isCompleted = task.status === 'Completed';

  const isOverdue = () => {
    if (isCompleted) return false;
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  };

  const overdue = isOverdue();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      whileHover={{ y: -6, scale: 1.02 }}
      role="button"
      tabIndex={0}
      onClick={() => onSelect?.(task)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(task);
        }
      }}
      className={cn(
        'card-glass p-4 flex flex-col group relative overflow-hidden cursor-pointer text-left',
        'focus:outline-none focus:ring-2 focus:ring-primary-500/40',
        overdue && 'ring-2 ring-red-400/40 dark:ring-red-500/30',
        isCompleted && 'opacity-90'
      )}
    >
      {overdue && (
        <div className="absolute top-0 right-0 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-red-500 text-white rounded-bl-lg z-10">
          Overdue
        </div>
      )}

      {isCompleted && (
        <div className="absolute top-0 left-0 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500 text-white rounded-br-lg z-10">
          Done
        </div>
      )}

      <div className="flex justify-between items-start mb-2 gap-2">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug line-clamp-2 flex-1 pr-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          {task.title}
        </h3>
        <div className="flex items-center gap-0.5 flex-shrink-0">
          {onEdit && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 opacity-0 group-hover:opacity-100 transition-all"
              title="Quick edit"
            >
              <Pencil className="h-3.5 w-3.5" />
            </motion.button>
          )}
          <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-primary-500 transition-colors" />
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
          <span>Progress</span>
          <span className="text-primary-600 dark:text-primary-400">{progress}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <motion.div
            layout
            className={cn(
              'h-1.5 rounded-full',
              isCompleted
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                : 'bg-gradient-to-r from-primary-600 to-accent-500'
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        <StatusBadge status={task.status} />
        <StatusBadge status={task.priority} showDot={false} />
      </div>

      <div className="flex flex-col gap-2.5 mt-auto pt-3 border-t border-slate-100/80 dark:border-slate-700/50">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center text-slate-500 font-medium max-w-[60%]">
            <FolderKanban className="h-3.5 w-3.5 mr-1 flex-shrink-0 text-slate-400" />
            <span className="truncate">{project?.title || 'Unknown Project'}</span>
          </div>
          <div
            className={cn(
              'flex items-center font-semibold flex-shrink-0',
              overdue ? 'text-red-500' : 'text-slate-400'
            )}
          >
            <Calendar className="h-3.5 w-3.5 mr-1" />
            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="text-xs text-slate-500 font-medium">Assigned To:</div>
          {assignee ? (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-200/60 dark:border-slate-700/80">
              <UserAvatar name={assignee.name} email={assignee.email} size="xs" />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[100px]">{assignee.name}</span>
            </div>
          ) : (
            <span className="text-xs text-slate-400 font-medium">Unassigned</span>
          )}
        </div>
      </div>
    </motion.div>
  );
};
