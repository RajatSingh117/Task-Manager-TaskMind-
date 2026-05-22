import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchProjectsApi } from '../services/projectService';
import { TaskCard } from '../components/TaskCard';
import { SkeletonCard } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useUsers } from '../context/UserContext';
import { useTasks } from '../context/TaskContext';
import { TASK_STATUSES } from '../lib/taskConstants';
import { Plus, Filter, CheckSquare, Search } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export const Tasks = () => {
  const { isAdmin, user } = useAuth();
  const { users } = useUsers();
  const { showToast } = useToast();
  const { tasks, addTask, replaceTask, openTaskDetail } = useTasks();

  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'Todo',
    priority: 'Medium',
    assigneeId: '',
    projectId: '',
    projectName: '',
    dueDate: '',
  });

  const [allProjects, setAllProjects] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const projs = await fetchProjectsApi();
        setAllProjects(projs || []);
      } catch (err) {
        console.error('Failed to fetch projects', err);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  const canEditTask = (task) => isAdmin || task.assigneeId === user?.id;

  const filteredTasks = tasks.filter((t) => {
    const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
    const matchesSearch =
      searchQuery === '' || t.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = isAdmin || t.assigneeId === user?.id;
    return matchesStatus && matchesPriority && matchesSearch && matchesRole;
  });

  const activeTasks = filteredTasks.filter((t) => t.status !== 'Completed');
  const completedTasks = filteredTasks.filter((t) => t.status === 'Completed');

  const handleEdit = (task) => {
    if (!canEditTask(task)) return;
    setSelectedTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      assigneeId: task.assigneeId?.toString() || '',
      projectId: task.projectId?.toString() || '',
      projectName: allProjects.find(p => String(p.id || p._id) === String(task.projectId))?.title || '',
      dueDate: task.dueDate || '',
    });
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setSelectedTask(null);
    setFormData({
      title: '',
      description: '',
      status: 'Todo',
      priority: 'Medium',
      assigneeId: '',
      projectId: '',
      projectName: '',
      dueDate: '',
    });
    setIsModalOpen(true);
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let finalProjectId = formData.projectId;

    if (!finalProjectId && formData.projectName) {
      // Check if it matches existing project
      const existing = allProjects.find(p => p.title.toLowerCase() === formData.projectName.toLowerCase());
      if (existing) {
        finalProjectId = existing.id || existing._id;
      } else {
        // Fallback for new typed project (if backend allows or ignores it)
        finalProjectId = null;
      }
    }

    try {
      if (selectedTask) {
        const progress =
          formData.status === 'Completed'
            ? 100
            : formData.status === 'Todo'
              ? 0
              : selectedTask.progress ?? 25;
        await replaceTask(selectedTask.id, {
          title: formData.title,
          description: formData.description,
          status: formData.status,
          priority: formData.priority,
          assigneeId: formData.assigneeId || selectedTask.assigneeId,
          projectId: finalProjectId || selectedTask.projectId,
          dueDate: formData.dueDate || selectedTask.dueDate,
          progress,
        });
        showToast('Task updated successfully');
      } else {
        await addTask({
          title: formData.title,
          description: formData.description,
          status: formData.status,
          priority: formData.priority,
          assigneeId: formData.assigneeId || user?.id,
          projectId: finalProjectId || (allProjects[0]?.id || allProjects[0]?._id),
          dueDate: formData.dueDate,
        });
        showToast('Task created successfully');
      }
      setIsModalOpen(false);
    } catch (err) {
      showToast(selectedTask ? 'Failed to update task' : 'Failed to create task', 'error');
    }
  };

  const activeFiltersCount =
    (statusFilter !== 'All' ? 1 : 0) +
    (priorityFilter !== 'All' ? 1 : 0) +
    (searchQuery !== '' ? 1 : 0);

  const selectedProject = allProjects.find(p => String(p.id || p._id) === String(formData.projectId));
  const availableMembers = selectedProject && selectedProject.members?.length > 0
    ? users.filter(u => 
        selectedProject.members.some(mId => String(mId) === String(u.id || u._id)) ||
        String(u.id || u._id) === String(formData.assigneeId)
      )
    : users;

  const renderGrid = (list, startIndex = 0) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {list.map((task, i) => (
        <TaskCard
          key={task.id || task._id}
          task={task}
          index={startIndex + i}
          onSelect={openTaskDetail}
          onEdit={canEditTask(task) ? handleEdit : undefined}
          project={allProjects.find(p => String(p.id || p._id) === String(task.projectId))}
        />
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CheckSquare className="h-6 w-6 text-primary-500" />
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Tasks <span className="gradient-text">Board</span>
              </h1>
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
              {isAdmin
                ? 'Click any task to open details and update progress.'
                : 'Open your assigned tasks to log work and update status.'}
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={handleCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold btn-primary"
            >
              <Plus className="h-4 w-4" />
              New Task
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="relative flex-1 sm:max-w-xs w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              className="input-field pl-9 py-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 px-3 py-2 shadow-sm">
              <Filter className="h-3.5 w-3.5 text-slate-400 mr-2" />
              <select
                className="bg-transparent border-none focus:outline-none text-sm text-slate-700 dark:text-slate-200 appearance-none pr-4 cursor-pointer"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-900 px-3 py-2 shadow-sm">
              <select
                className="bg-transparent border-none focus:outline-none text-sm text-slate-700 dark:text-slate-200 appearance-none pr-4 cursor-pointer"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            {activeFiltersCount > 0 && (
              <button
                onClick={() => {
                  setStatusFilter('All');
                  setPriorityFilter('All');
                  setSearchQuery('');
                }}
                className="text-xs font-medium text-primary-600 hover:text-primary-700 transition-colors whitespace-nowrap"
              >
                Clear filters ({activeFiltersCount})
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="text-center py-16 card-glass">
          <CheckSquare className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No tasks found</p>
          <p className="text-slate-400 text-sm mt-1">
            {activeFiltersCount > 0 ? 'Try adjusting your filters.' : 'Create a new task to get started.'}
          </p>
        </div>
      ) : (
        <>
          {activeTasks.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Active ({activeTasks.length})
              </h2>
              {renderGrid(activeTasks)}
            </section>
          )}

          {completedTasks.length > 0 && (
            <motion.section
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3 pt-2"
            >
              <h2 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                Completed ({completedTasks.length})
              </h2>
              {renderGrid(completedTasks, activeTasks.length)}
            </motion.section>
          )}
        </>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedTask ? 'Edit Task' : 'Create New Task'}
        size="md"
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Task Title
            </label>
            <input
              id="task-title"
              type="text"
              required
              className="input-field"
              placeholder="What needs to be done?"
              value={formData.title}
              onChange={(e) => handleFormChange('title', e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="task-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              id="task-desc"
              rows={2}
              className="input-field resize-none"
              placeholder="Add some details..."
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-status" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Status
              </label>
              <select
                id="task-status"
                className="input-field"
                value={formData.status}
                onChange={(e) => handleFormChange('status', e.target.value)}
              >
                {TASK_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Priority
              </label>
              <select
                id="task-priority"
                className="input-field"
                value={formData.priority}
                onChange={(e) => handleFormChange('priority', e.target.value)}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-assignee" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Assign To
              </label>
              <select
                id="task-assignee"
                className="input-field"
                value={formData.assigneeId}
                onChange={(e) => handleFormChange('assigneeId', e.target.value)}
              >
                <option value="">Select member</option>
                {availableMembers.map((u) => (
                  <option key={u.id || u._id} value={u.id || u._id}>
                    {u.name} {selectedProject && selectedProject.members?.length > 0 ? '' : '(All Users)'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="task-project" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Project
              </label>
              <input
                id="task-project"
                type="text"
                className="input-field"
                placeholder="Select or type to create..."
                value={formData.projectName || ''}
                onChange={(e) => {
                  handleFormChange('projectName', e.target.value);
                  const matchedProj = allProjects.find(p => p.title.toLowerCase() === e.target.value.toLowerCase());
                  handleFormChange('projectId', matchedProj ? (matchedProj.id || matchedProj._id) : '');
                }}
                list="project-options"
              />
              <datalist id="project-options">
                {allProjects.map((p) => (
                  <option key={p.id || p._id} value={p.title} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label htmlFor="task-due" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Due Date
            </label>
            <input
              id="task-due"
              type="date"
              className="input-field"
              value={formData.dueDate}
              onChange={(e) => handleFormChange('dueDate', e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-3 border-t border-slate-100 dark:border-slate-700">
            <button type="button" className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium btn-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold btn-primary">
              {selectedTask ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
