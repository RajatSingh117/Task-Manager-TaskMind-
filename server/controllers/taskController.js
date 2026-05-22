import Task from '../models/Task.js';

// ─── POST /api/tasks ────────────────────────────────────
// Create a new task (Admin only)
export const createTask = async (req, res, next) => {
  try {
    const { title, description, projectId, assigneeId, status, priority, dueDate } =
      req.body;

    if (!title || !projectId || !assigneeId) {
      res.status(400);
      throw new Error('Title, projectId, and assigneeId are required');
    }

    const task = await Task.create({
      title,
      description,
      projectId,
      assigneeId,
      status: status || 'Todo',
      priority: priority || 'Medium',
      dueDate,
      progress: 0,
      createdBy: req.user._id,
      activity: [
        {
          userId: req.user._id,
          userName: req.user.name,
          message: 'Task created',
          status: status || 'Todo',
          progress: 0,
          timestamp: new Date(),
        },
      ],
    });

    // Populate references before returning
    await task.populate('assigneeId', 'name email role');
    await task.populate('projectId', 'title');

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/tasks ─────────────────────────────────────
// List tasks (Admin sees all, Member sees assigned)
export const getTasks = async (req, res, next) => {
  try {
    let filter = {};

    // Members only see tasks assigned to them
    if (req.user.role !== 'Admin') {
      filter = { assigneeId: req.user._id };
    }

    const tasks = await Task.find(filter)
      .populate('assigneeId', 'name email role')
      .populate('projectId', 'title')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/tasks/:id ─────────────────────────────────
// Get a single task by ID
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assigneeId', 'name email role')
      .populate('projectId', 'title')
      .populate('createdBy', 'name email');

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/tasks/:id ─────────────────────────────────
// Update a task (Admin or assignee)
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // RBAC: Admin or the assigned user can update
    if (
      req.user.role !== 'Admin' &&
      task.assigneeId.toString() !== req.user._id.toString()
    ) {
      res.status(403);
      throw new Error('Not authorized to update this task');
    }

    const { title, description, status, priority, assigneeId, projectId, dueDate, progress } =
      req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (assigneeId !== undefined) task.assigneeId = assigneeId;
    if (projectId !== undefined) task.projectId = projectId;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (progress !== undefined) {
      task.progress = Math.min(100, Math.max(0, Number(progress)));
      // Auto-complete when progress hits 100%
      if (task.progress >= 100) {
        task.status = 'Completed';
      }
    }

    const updated = await task.save();
    await updated.populate('assigneeId', 'name email role');
    await updated.populate('projectId', 'title');

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/tasks/:id ──────────────────────────────
// Delete a task (Admin only)
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};

// ─── PATCH /api/tasks/:id/progress ──────────────────────
// Update task progress, status, and add activity entry
export const updateTaskProgress = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // RBAC: Admin or the assigned user can update progress
    if (
      req.user.role !== 'Admin' &&
      task.assigneeId.toString() !== req.user._id.toString()
    ) {
      res.status(403);
      throw new Error('Not authorized to update this task');
    }

    const { status, progress, comment } = req.body;

    let nextProgress = Math.min(100, Math.max(0, Number(progress ?? task.progress)));
    let nextStatus = status || task.status;

    // Auto-complete when progress reaches 100%
    if (nextProgress >= 100) {
      nextProgress = 100;
      nextStatus = 'Completed';
    }

    task.status = nextStatus;
    task.progress = nextProgress;

    // Add activity entry
    task.activity.unshift({
      userId: req.user._id,
      userName: req.user.name,
      message: comment?.trim() || `Progress updated to ${nextProgress}%`,
      status: nextStatus,
      progress: nextProgress,
      timestamp: new Date(),
    });

    const updated = await task.save();
    await updated.populate('assigneeId', 'name email role');
    await updated.populate('projectId', 'title');

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// ─── POST /api/tasks/:id/comments ───────────────────────
// Add a comment to the task's activity timeline
export const addTaskComment = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    const { message } = req.body;

    if (!message?.trim()) {
      res.status(400);
      throw new Error('Comment message is required');
    }

    task.activity.unshift({
      userId: req.user._id,
      userName: req.user.name,
      message: message.trim(),
      status: task.status,
      progress: task.progress,
      timestamp: new Date(),
    });

    const updated = await task.save();
    await updated.populate('assigneeId', 'name email role');

    res.status(201).json(updated);
  } catch (error) {
    next(error);
  }
};
