import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { normalizeTaskStatus, progressToStatus, statusProgressHint } from '../lib/taskConstants';
import { patchTaskProgressApi, postTaskCommentApi, updateTaskApi } from '../services/taskService';
import api from '../services/api';

const TaskContext = createContext(null);

const enrichTask = (task) => {
  const status = normalizeTaskStatus(task.status);
  return {
    progress: task.progress ?? statusProgressHint(status),
    activity: task.activity ?? [
      {
        id: `${task.id || task._id}-init`,
        userId: task.assigneeId?._id || task.assigneeId?.id || task.assigneeId,
        userName: task.assigneeId?.name || 'System',
        message: 'Task created',
        status,
        progress: task.progress ?? statusProgressHint(status),
        timestamp: task.createdAt ? `${task.createdAt}T09:00:00.000Z` : new Date().toISOString(),
      },
    ],
    ...task,
    // Normalise id — MongoDB uses _id, frontend expects id
    id: task.id || task._id,
    status,
  };
};

export const TaskProvider = ({ children }) => {
  const [taskList, setTaskList] = useState([]);
  const [detailTaskId, setDetailTaskId] = useState(null);
  const [justCompletedId, setJustCompletedId] = useState(null);

  // ─── Load tasks from API on mount ─────────────────
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) return;
        const { data } = await api.get('/tasks');
        if (Array.isArray(data) && data.length > 0) {
          const enriched = data.map(enrichTask);
          setTaskList(enriched);
        } else {
          setTaskList([]);
        }
      } catch (err) {
        console.error('Failed to fetch tasks:', err);
        setTaskList([]);
      }
    };
    loadTasks();
  }, []);

  const persistList = useCallback((updater) => {
    setTaskList((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  }, []);

  const getTaskById = useCallback(
    (id) => taskList.find((t) => String(t.id) === String(id) || String(t._id) === String(id)) || null,
    [taskList]
  );

  const detailTask = detailTaskId != null ? getTaskById(detailTaskId) : null;

  const openTaskDetail = useCallback((taskOrId) => {
    const id = typeof taskOrId === 'object' ? (taskOrId.id || taskOrId._id) : taskOrId;
    setDetailTaskId(id);
  }, []);

  const closeTaskDetail = useCallback(() => {
    setDetailTaskId(null);
  }, []);

  const addTask = useCallback(async (task) => {
    try {
      const { data } = await api.post('/tasks', task);
      const enriched = enrichTask(data);
      persistList((prev) => [enriched, ...prev]);
      return enriched;
    } catch (err) {
      console.error('Failed to create task on backend:', err);
      throw err;
    }
  }, [persistList]);

  const replaceTask = useCallback(async (id, updates) => {
    try {
      // Optimistic update
      persistList((prev) =>
        prev.map((t) => {
          const taskId = String(t.id || t._id);
          return taskId === String(id) ? enrichTask({ ...t, ...updates }) : t;
        })
      );
      
      await api.put(`/tasks/${id}`, updates);
    } catch (err) {
      console.error('Failed to update task on backend:', err);
    }
  }, [persistList]);

  const appendActivity = useCallback((taskId, entry) => {
    persistList((prev) =>
      prev.map((t) => {
        const tId = String(t.id || t._id);
        if (tId !== String(taskId)) return t;
        return {
          ...t,
          activity: [
            {
              id: `${taskId}-${Date.now()}`,
              timestamp: new Date().toISOString(),
              ...entry,
            },
            ...t.activity,
          ],
        };
      })
    );
  }, [persistList]);

  const updateTaskProgress = useCallback(
    async ({ taskId, status, progress, comment, user }) => {
      const task = getTaskById(taskId);
      if (!task) return null;

      let nextProgress = Math.min(100, Math.max(0, Number(progress)));
      let nextStatus = normalizeTaskStatus(status ?? task.status);

      if (nextProgress >= 100) {
        nextProgress = 100;
        nextStatus = 'Completed';
      } else if (!status) {
        nextStatus = progressToStatus(nextProgress, nextStatus);
      }

      const payload = {
        status: nextStatus,
        progress: nextProgress,
        comment,
      };

      await patchTaskProgressApi(taskId, payload);
      await updateTaskApi(taskId, payload);

      const activityEntry = {
        userId: user.id || user._id,
        userName: user.name,
        message: comment?.trim() || `Progress updated to ${nextProgress}%`,
        status: nextStatus,
        progress: nextProgress,
      };

      replaceTask(taskId, { status: nextStatus, progress: nextProgress });
      appendActivity(taskId, activityEntry);

      if (nextStatus === 'Completed' && task.status !== 'Completed') {
        setJustCompletedId(taskId);
        window.setTimeout(() => setJustCompletedId(null), 2800);
      }

      return getTaskById(taskId);
    },
    [appendActivity, getTaskById, replaceTask]
  );

  const postComment = useCallback(
    async ({ taskId, comment, user }) => {
      if (!comment?.trim()) return null;
      await postTaskCommentApi(taskId, { message: comment });
      appendActivity(taskId, {
        userId: user.id || user._id,
        userName: user.name,
        message: comment.trim(),
        status: getTaskById(taskId)?.status,
        progress: getTaskById(taskId)?.progress,
      });
      return getTaskById(taskId);
    },
    [appendActivity, getTaskById]
  );

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalTasks = taskList.length;
    const completedTasks = taskList.filter((t) => normalizeTaskStatus(t.status) === 'Completed').length;
    const todoTasks = taskList.filter((t) => normalizeTaskStatus(t.status) === 'Todo').length;
    const inProgressTasks = taskList.filter((t) => normalizeTaskStatus(t.status) === 'In Progress').length;
    const reviewTasks = taskList.filter((t) => normalizeTaskStatus(t.status) === 'Review').length;
    const overdueTasks = taskList.filter((t) => {
      const due = new Date(t.dueDate);
      due.setHours(0, 0, 0, 0);
      return normalizeTaskStatus(t.status) !== 'Completed' && due < today;
    }).length;

    return {
      totalTasks,
      completedTasks,
      pendingTasks: todoTasks,
      todoTasks,
      inProgressTasks,
      reviewTasks,
      overdueTasks,
    };
  }, [taskList]);

  const value = {
    tasks: taskList,
    setTasks: persistList,
    stats,
    detailTask,
    detailTaskId,
    openTaskDetail,
    closeTaskDetail,
    getTaskById,
    addTask,
    replaceTask,
    updateTaskProgress,
    postComment,
    justCompletedId,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTasks = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
};
