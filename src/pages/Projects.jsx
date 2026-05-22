import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchProjectsApi, createProjectApi, deleteProjectApi, updateProjectApi } from '../services/projectService';
import { ProjectCard } from '../components/ProjectCard';
import { SkeletonCard } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useUsers } from '../context/UserContext';
import { Plus, FolderKanban, Calendar, Check } from 'lucide-react';
import { cn } from '../lib/cn';
import { Modal } from '../components/Modal';
import { UserAvatar } from '../components/UserAvatar';
import { useToast } from '../context/ToastContext';

export const Projects = () => {
  const { isAdmin } = useAuth();
  const { users } = useUsers();
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    members: [],
    progress: 0,
  });

  useEffect(() => {
    const loadProjects = async () => {
      setLoading(true);
      const data = await fetchProjectsApi();
      setProjects(data || []);
      setLoading(false);
    };
    loadProjects();
  }, []);

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMemberToggle = (userId) => {
    setFormData(prev => ({
      ...prev,
      members: prev.members.includes(userId)
        ? prev.members.filter(id => id !== userId)
        : [...prev.members, userId],
    }));
  };

  const handleCreate = () => {
    setSelectedProject(null);
    setFormData({ title: '', description: '', dueDate: '', members: [], progress: 0 });
    setIsModalOpen(true);
  };

  const handleEdit = (project) => {
    setSelectedProject(project);
    setFormData({
      title: project.title,
      description: project.description || '',
      dueDate: project.dueDate ? new Date(project.dueDate).toISOString().split('T')[0] : '',
      members: project.members?.map(m => m.id || m._id) || [],
      progress: project.progress || 0,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: formData.title,
      description: formData.description,
      status: selectedProject ? selectedProject.status : 'Planning',
      members: formData.members,
      dueDate: formData.dueDate || '2026-08-01',
      progress: formData.progress || 0,
    };

    try {
      if (selectedProject) {
        const updatedProject = await updateProjectApi(selectedProject.id || selectedProject._id, payload);
        if (updatedProject) {
          setProjects(prev => prev.map(p => (p.id || p._id) === (selectedProject.id || selectedProject._id) ? updatedProject : p));
          setFormData({ title: '', description: '', dueDate: '', members: [] });
          setIsModalOpen(false);
          showToast('Project updated successfully');
        } else {
          showToast('Failed to update project', 'error');
        }
      } else {
        const newProject = await createProjectApi(payload);
        if (newProject) {
          setProjects(prev => [newProject, ...prev]);
          setFormData({ title: '', description: '', dueDate: '', members: [] });
          setIsModalOpen(false);
          showToast('Project created successfully');
        } else {
          showToast('Failed to create project', 'error');
        }
      }
    } catch (err) {
      showToast(selectedProject ? 'Failed to update project' : 'Failed to create project', 'error');
    }
  };

  const handleDelete = async (projectId) => {
    try {
      const success = await deleteProjectApi(projectId);
      if (success) {
        setProjects(prev => prev.filter(p => p.id !== projectId));
        showToast('Project removed', 'info');
      } else {
        showToast('Failed to remove project', 'error');
      }
    } catch (err) {
      showToast('Failed to remove project', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FolderKanban className="h-6 w-6 text-primary-500" />
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Projects <span className="gradient-text">Hub</span>
            </h1>
          </div>
          <p className="text-slate-500 mt-1 text-sm">
            Manage and track your team's initiatives.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold btn-primary"
          >
            <Plus className="h-4 w-4" />
            Create Project
          </button>
        )}
      </div>

      {/* Project Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
          : projects.map(project => (
              <ProjectCard
                key={project.id || project._id}
                project={project}
                isAdmin={isAdmin}
                onDelete={handleDelete}
                onEdit={handleEdit}
                index={projects.indexOf(project)}
              />
            ))
        }
      </div>

      {!loading && projects.length === 0 && (
        <div className="text-center py-16 card">
          <FolderKanban className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No projects yet</p>
          <p className="text-slate-400 text-sm mt-1">Create your first project to get started.</p>
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedProject ? "Edit Project" : "Create New Project"}
        size="md"
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Title */}
          <div>
            <label htmlFor="project-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Project Title
            </label>
            <input
              id="project-title"
              type="text"
              required
              className="input-field"
              placeholder="e.g. Website Redesign"
              value={formData.title}
              onChange={(e) => handleFormChange('title', e.target.value)}
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="project-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="project-desc"
              rows={3}
              className="input-field resize-none"
              placeholder="Brief description of the project..."
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
            />
          </div>

          {/* Due Date */}
          <div>
            <label htmlFor="project-due" className="block text-sm font-medium text-slate-700 mb-1.5">
              Due Date
            </label>
            <input
              id="project-due"
              type="date"
              className="input-field"
              value={formData.dueDate}
              onChange={(e) => handleFormChange('dueDate', e.target.value)}
            />
          </div>

          {/* Team Members */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Team Members
            </label>
            <div className="flex flex-wrap gap-2">
              {users.map((u) => {
                const uid = u.id || u._id;
                const isSelected = formData.members.includes(uid);
                return (
                  <motion.button
                    key={uid}
                    type="button"
                    onClick={() => handleMemberToggle(uid)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      'relative overflow-hidden flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-300',
                      isSelected
                        ? 'border-primary-500 bg-gradient-to-r from-primary-50 to-primary-100/50 dark:from-primary-900/40 dark:to-primary-800/20 text-primary-700 dark:text-primary-300 shadow-[0_0_12px_rgba(14,165,233,0.3)] ring-1 ring-primary-500'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    )}
                  >
                    <UserAvatar name={u.name} email={u.email} size="xs" />
                    {u.name}
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          className="flex items-center justify-center bg-primary-500 text-white rounded-full p-0.5 ml-1"
                        >
                          <Check className="h-3 w-3" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Project Progress Slider (Edit Mode Only) */}
          {selectedProject && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Project Progress</span>
                <span className="text-primary-600 font-bold">{formData.progress}%</span>
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={formData.progress}
                onChange={(e) => handleFormChange('progress', Number(e.target.value))}
                className="w-full accent-primary-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium btn-secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl text-sm font-semibold btn-primary"
            >
              {selectedProject ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
