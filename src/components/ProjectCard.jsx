import { motion } from 'framer-motion';
import { Calendar, Trash2, Users, Edit2 } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { useUsers } from '../context/UserContext';
import { UserAvatar } from './UserAvatar';
import { cn } from '../lib/cn';

export const ProjectCard = ({ project, isAdmin, onDelete, onEdit, index = 0 }) => {
  const { getUserById } = useUsers();
  const teamMembers = project.members.map((id) => getUserById(id)).filter(Boolean);

  const progressColor =
    project.progress === 100
      ? 'from-emerald-500 to-emerald-400'
      : project.progress >= 50
        ? 'from-primary-600 to-accent-500'
        : 'from-amber-500 to-orange-400';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="card-glass card-hover flex flex-col h-full group overflow-hidden"
    >
      <div className={cn('h-1.5 bg-gradient-to-r', progressColor)} />

      <div className="p-5 flex-1">
        <div className="flex justify-between items-start gap-2 mb-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors leading-snug">
            {project.title}
          </h3>
          <StatusBadge status={project.status} />
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-5 leading-relaxed">
          {project.description}
        </p>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-slate-500 dark:text-slate-400">Completion</span>
            <span className="text-primary-600 dark:text-primary-400">{project.progress}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${project.progress}%` }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className={cn('h-2.5 rounded-full bg-gradient-to-r shadow-sm', progressColor)}
            />
          </div>
        </div>
      </div>

      <div className="px-5 py-4 border-t border-slate-100/80 dark:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col gap-3">
        <div>
          <div className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> Project Members:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {teamMembers.length > 0 ? (
              teamMembers.map((member) => (
                <div key={member.id || member._id} className="flex items-center gap-1.5 px-2 py-1 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:border-primary-300 transition-colors cursor-default">
                  <UserAvatar name={member.name} email={member.email} size="xs" />
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">{member.name}</span>
                </div>
              ))
            ) : (
              <span className="text-xs text-slate-400 italic">No members assigned</span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200/60 dark:border-slate-700/50">
          <div className="flex items-center text-xs text-slate-400 font-medium">
            <Calendar className="h-3.5 w-3.5 mr-1 text-primary-500" />
            {new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
          {isAdmin && (
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(project);
                  }}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-950/40 transition-all opacity-0 group-hover:opacity-100"
                  title="Edit project"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(project.id || project._id);
                  }}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-all opacity-0 group-hover:opacity-100"
                  title="Delete project"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
