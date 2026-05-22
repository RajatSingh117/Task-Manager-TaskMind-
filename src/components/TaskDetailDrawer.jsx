import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Calendar,
  FolderKanban,
  Flag,
  CheckCircle2,
  MessageSquare,
  Save,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import { TASK_STATUSES } from '../lib/taskConstants';
import { getProjectById } from '../data/mockData';
import { useUsers } from '../context/UserContext';
import { StatusBadge } from './StatusBadge';
import { UserAvatar } from './UserAvatar';
import { CircularProgress } from './CircularProgress';
import { TaskActivityTimeline } from './TaskActivityTimeline';
import { cn } from '../lib/cn';

export const TaskDetailDrawer = () => {
  const { user, isAdmin } = useAuth();
  const { getUserById } = useUsers();
  const { showToast } = useToast();
  const {
    detailTask,
    detailTaskId,
    closeTaskDetail,
    updateTaskProgress,
    postComment,
    justCompletedId,
  } = useTasks();

  const [status, setStatus] = useState('Todo');
  const [progress, setProgress] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const canEdit = detailTask && (isAdmin || detailTask.assigneeId === user?.id);

  useEffect(() => {
    if (!detailTask) return;
    setStatus(detailTask.status);
    setProgress(detailTask.progress ?? 0);
    setComment('');
  }, [detailTask]);

  useEffect(() => {
    if (justCompletedId && detailTask?.id === justCompletedId) {
      setShowSuccess(true);
      const t = window.setTimeout(() => setShowSuccess(false), 2500);
      return () => clearTimeout(t);
    }
  }, [justCompletedId, detailTask?.id]);

  const handleProgressChange = (value) => {
    const num = Number(value);
    setProgress(num);
    if (num >= 100) setStatus('Completed');
  };

  const handleStatusChange = (next) => {
    setStatus(next);
    if (next === 'Completed') setProgress(100);
    else if (next === 'Todo') setProgress(0);
    else if (next === 'Review') setProgress((p) => Math.max(p, 75));
    else if (next === 'In Progress') setProgress((p) => (p < 10 ? 25 : p));
  };

  const handleSaveProgress = async () => {
    if (!detailTask || !canEdit || !user) return;
    setSaving(true);
    try {
      await updateTaskProgress({
        taskId: detailTask.id,
        status,
        progress,
        comment,
        user,
      });
      showToast(
        progress >= 100 || status === 'Completed' ? 'Task marked as completed!' : 'Progress saved',
        progress >= 100 ? 'success' : 'success'
      );
      setComment('');
    } catch {
      showToast('Could not save update', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickComplete = async () => {
    setProgress(100);
    setStatus('Completed');
    if (!detailTask || !canEdit || !user) return;
    setSaving(true);
    await updateTaskProgress({
      taskId: detailTask.id,
      status: 'Completed',
      progress: 100,
      comment: comment || 'Marked as completed',
      user,
    });
    showToast('Task completed!', 'success');
    setComment('');
    setSaving(false);
  };

  const assignee = detailTask ? getUserById(detailTask.assigneeId) : null;
  const project = detailTask ? getProjectById(detailTask.projectId) : null;
  const isCompleted = detailTask?.status === 'Completed';

  return (
    <AnimatePresence>
      {detailTaskId != null && detailTask && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-slate-950/60 backdrop-blur-sm"
            onClick={closeTaskDetail}
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="absolute top-0 right-0 bottom-0 z-50 w-full max-w-lg flex flex-col card-glass border-l border-slate-200/80 dark:border-slate-700/60 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-primary-500/5 to-accent-500/5">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400 mb-1">
                  Task details
                </p>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-snug pr-2">
                  {detailTask.title}
                </h2>
                <div className="flex flex-wrap gap-2 mt-3">
                  <StatusBadge status={detailTask.status} />
                  <StatusBadge status={detailTask.priority} showDot={false} />
                </div>
              </div>
              <button
                type="button"
                onClick={closeTaskDetail}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <AnimatePresence>
                {(showSuccess || isCompleted) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-3 rounded-2xl bg-emerald-500/15 border border-emerald-300/50 dark:border-emerald-500/30 px-4 py-3"
                  >
                    <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                    <div>
                      <p className="font-bold text-emerald-800 dark:text-emerald-200">Task completed</p>
                      <p className="text-sm text-emerald-700/80 dark:text-emerald-300/80">Great work — moved to completed.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col sm:flex-row items-center gap-6 card-glass p-5">
                <CircularProgress value={detailTask.progress ?? 0} />
                <div className="flex-1 w-full space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-500 mb-1.5">
                      <span>Progress</span>
                      <span>{detailTask.progress ?? 0}%</span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <motion.div
                        layout
                        className="h-3 rounded-full bg-gradient-to-r from-primary-600 to-accent-500"
                        style={{ width: `${detailTask.progress ?? 0}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>
                  {!canEdit && (
                    <p className="text-xs text-slate-500">View only — assigned to another member.</p>
                  )}
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {detailTask.description || 'No description provided.'}
              </p>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-700">
                  <p className="text-xs text-slate-500 mb-2 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Due date
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {new Date(detailTask.dueDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-700">
                  <p className="text-xs text-slate-500 mb-2">Created</p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{detailTask.createdAt}</p>
                </div>
                <div className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-700 col-span-2">
                  <p className="text-xs text-slate-500 mb-2 flex items-center gap-1">
                    <FolderKanban className="h-3.5 w-3.5" /> Project
                  </p>
                  <p className="font-bold text-primary-600 dark:text-primary-400 cursor-pointer hover:underline">
                    {project?.title || '—'}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 p-3 border border-slate-100 dark:border-slate-700 col-span-2 flex flex-col justify-center">
                  <p className="text-xs text-slate-500 mb-2">Assigned To:</p>
                  <div className="flex items-center gap-2">
                    <UserAvatar name={assignee?.name} email={assignee?.email} size="sm" />
                    <span className="font-semibold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 shadow-sm">
                      {assignee?.name || 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>

              {canEdit && !isCompleted && (
                <div className="card-glass p-5 space-y-4 border border-primary-200/40 dark:border-primary-500/20">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Flag className="h-4 w-4 text-primary-500" />
                    Update progress
                  </h3>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-2">Status</label>
                    <div className="flex flex-wrap gap-2">
                      {TASK_STATUSES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleStatusChange(s)}
                          className={cn(
                            'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all',
                            status === s
                              ? 'border-primary-500 bg-primary-500/15 text-primary-700 dark:text-primary-300'
                              : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-primary-300'
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-2">
                      Completion — {progress}%
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={progress}
                      onChange={(e) => handleProgressChange(e.target.value)}
                      className="w-full accent-primary-600"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-500 block mb-2 flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5" />
                      Work log / comment
                    </label>
                    <textarea
                      rows={3}
                      className="input-field resize-none"
                      placeholder="e.g. API integration in progress..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveProgress}
                      className="flex-1 btn-primary py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                    >
                      <Save className="h-4 w-4" />
                      {saving ? 'Saving...' : 'Save update'}
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleQuickComplete}
                      className="flex-1 py-2.5 rounded-xl text-sm font-bold border border-emerald-300 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
                    >
                      Mark complete
                    </button>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Activity timeline</h3>
                <TaskActivityTimeline activity={detailTask.activity} />
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
