import Project from '../models/Project.js';
import Task from '../models/Task.js';

// ─── POST /api/projects ─────────────────────────────────
// Create a new project (Admin only)
export const createProject = async (req, res, next) => {
  try {
    const { title, description, members, dueDate, status } = req.body;

    if (!title) {
      res.status(400);
      throw new Error('Project title is required');
    }

    const project = await Project.create({
      title,
      description,
      createdBy: req.user._id,
      members: members || [],
      dueDate,
      status: status || 'Planning',
      progress: 0,
    });

    // Populate members before returning
    await project.populate('members', 'name email role');
    await project.populate('createdBy', 'name email');

    // Attach task counts
    const result = project.toObject();
    result.tasksCount = 0;
    result.completedTasksCount = 0;

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/projects ──────────────────────────────────
// List projects (Admin sees all, Member sees assigned)
export const getProjects = async (req, res, next) => {
  try {
    let filter = {};

    // Members only see projects they belong to
    if (req.user.role !== 'Admin') {
      filter = { members: req.user._id };
    }

    const projects = await Project.find(filter)
      .populate('members', 'name email role')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    // Attach task counts to each project
    const results = await Promise.all(
      projects.map(async (project) => {
        const obj = project.toObject();
        const tasks = await Task.find({ projectId: project._id });
        obj.tasksCount = tasks.length;
        obj.completedTasksCount = tasks.filter(
          (t) => t.status === 'Completed'
        ).length;
        return obj;
      })
    );

    res.json(results);
  } catch (error) {
    next(error);
  }
};

// ─── GET /api/projects/:id ──────────────────────────────
// Get a single project by ID
export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members', 'name email role')
      .populate('createdBy', 'name email');

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    const result = project.toObject();
    const tasks = await Task.find({ projectId: project._id });
    result.tasksCount = tasks.length;
    result.completedTasksCount = tasks.filter(
      (t) => t.status === 'Completed'
    ).length;

    res.json(result);
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/projects/:id ──────────────────────────────
// Update a project (Admin only)
export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    const { title, description, members, dueDate, status, progress } = req.body;

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (members !== undefined) project.members = members;
    if (dueDate !== undefined) project.dueDate = dueDate;
    if (status !== undefined) project.status = status;
    if (progress !== undefined) project.progress = progress;

    const updated = await project.save();
    await updated.populate('members', 'name email role');
    await updated.populate('createdBy', 'name email');

    const result = updated.toObject();
    const tasks = await Task.find({ projectId: updated._id });
    result.tasksCount = tasks.length;
    result.completedTasksCount = tasks.filter(
      (t) => t.status === 'Completed'
    ).length;

    res.json(result);
  } catch (error) {
    next(error);
  }
};

// ─── DELETE /api/projects/:id ───────────────────────────
// Delete a project and its tasks (Admin only)
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      res.status(404);
      throw new Error('Project not found');
    }

    // Delete all tasks belonging to this project
    await Task.deleteMany({ projectId: project._id });

    await Project.findByIdAndDelete(req.params.id);

    res.json({ message: 'Project and related tasks deleted' });
  } catch (error) {
    next(error);
  }
};
