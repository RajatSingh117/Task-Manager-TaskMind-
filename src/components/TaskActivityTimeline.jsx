import { motion } from 'framer-motion';
import { UserAvatar } from './UserAvatar';
import { StatusBadge } from './StatusBadge';

const formatTime = (iso) => {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

export const TaskActivityTimeline = ({ activity = [] }) => {
  if (!activity.length) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
        No activity yet. Post an update to start the timeline.
      </p>
    );
  }

  return (
    <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
      {activity.map((entry, index) => (
        <motion.div
          key={entry.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.04 }}
          className="flex gap-3 relative"
        >
          <div className="flex flex-col items-center">
            <UserAvatar name={entry.userName} size="sm" />
            {index < activity.length - 1 && (
              <div className="w-px flex-1 min-h-[24px] bg-slate-200 dark:bg-slate-700 mt-2" />
            )}
          </div>
          <div className="flex-1 pb-4 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{entry.userName}</span>
              <span className="text-xs text-slate-400">{formatTime(entry.timestamp)}</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{entry.message}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {entry.status && <StatusBadge status={entry.status} showDot={false} />}
              {typeof entry.progress === 'number' && (
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400">{entry.progress}%</span>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
