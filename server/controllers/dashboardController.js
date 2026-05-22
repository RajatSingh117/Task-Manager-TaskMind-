import Task from '../models/Task.js';
import Project from '../models/Project.js';

// ─── GET /api/dashboard/stats ───────────────────────────
// Return aggregated dashboard statistics
export const getDashboardStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Fetch all tasks (or only user's tasks for Members)
    let taskFilter = {};
    if (req.user.role !== 'Admin') {
      taskFilter = { assigneeId: req.user._id };
    }

    const tasks = await Task.find(taskFilter);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
    const todoTasks = tasks.filter((t) => t.status === 'Todo').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
    const reviewTasks = tasks.filter((t) => t.status === 'Review').length;
    const overdueTasks = tasks.filter((t) => {
      if (!t.dueDate) return false;
      const due = new Date(t.dueDate);
      due.setHours(0, 0, 0, 0);
      return t.status !== 'Completed' && due < today;
    }).length;

    // Count active projects
    let projectFilter = {};
    if (req.user.role !== 'Admin') {
      projectFilter = { members: req.user._id };
    }
    const activeProjects = await Project.countDocuments({
      ...projectFilter,
      status: { $ne: 'Completed' },
    });

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks: todoTasks,
      todoTasks,
      inProgressTasks,
      reviewTasks,
      overdueTasks,
      activeProjects,
    });
  } catch (error) {
    next(error);
  }
};
