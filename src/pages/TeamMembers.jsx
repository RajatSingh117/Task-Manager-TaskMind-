import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useUsers } from '../context/UserContext';
import { useTasks } from '../context/TaskContext';
import { UserAvatar } from '../components/UserAvatar';
import { fetchProjectsApi } from '../services/projectService';
import { Users, Briefcase, Award } from 'lucide-react';

export const TeamMembers = () => {
  const { user } = useAuth();
  const { users } = useUsers();
  const { tasks } = useTasks();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await fetchProjectsApi();
        setProjects(data || []);
      } catch (err) {
        console.error('Failed to fetch projects', err);
      }
    };
    loadProjects();
  }, []);

  const memberStats = users.map((member) => {
    const uid = String(member.id || member._id);
    const assignedTasks = tasks.filter(
      (task) => String(task.assigneeId?._id || task.assigneeId?.id || task.assigneeId) === uid
    );
    const assignedProjects = projects.filter(
      (project) => project.members?.some(m => String(m.id || m._id || m) === uid)
    );
    const completedTasks = assignedTasks.filter((task) => task.status === 'Completed').length;
    return {
      ...member,
      assignedTasks: assignedTasks.length,
      assignedProjects: assignedProjects.length,
      completedTasks,
      completionRate: assignedTasks.length ? Math.round((completedTasks / assignedTasks.length) * 100) : 0,
    };
  });

  const topPerformer = memberStats.reduce(
    (top, member) => (member.completionRate > top.completionRate ? member : top),
    memberStats[0]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-end">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            <span className="gradient-text">TaskMind</span> Team
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Workload overview and completion rates for your workspace members.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-medium">Signed in as {user?.name}</div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card-glass p-6 card-hover">
          <div className="flex items-center gap-3 mb-4">
            <Users className="h-4 w-4 text-primary-600" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">Active Members</h2>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{users.length}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">People available for task assignment.</p>
        </div>

        <div className="card-glass p-6 card-hover">
          <div className="flex items-center gap-3 mb-4">
            <Briefcase className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">Open Assignments</h2>
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {tasks.filter((task) => task.status !== 'Completed').length}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">Tasks pending or in progress.</p>
        </div>

        <div className="card-glass p-6 card-hover">
          <div className="flex items-center gap-3 mb-4">
            <Award className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200">Highest Completion</h2>
          </div>
          <div className="flex items-center gap-3">
            <UserAvatar name={topPerformer?.name} email={topPerformer?.email} size="md" />
            <div>
              <p className="text-lg font-bold text-slate-900 dark:text-white">{topPerformer?.name}</p>
              <p className="text-sm text-slate-500">{topPerformer?.completionRate}% completion rate</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card-glass p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">Member workload</h2>
        <div className="space-y-4">
          {memberStats.map((member, index) => {
            const uid = member.id || member._id;
            return (
            <motion.div
              key={uid}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="border border-slate-100 dark:border-slate-700 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-800/30"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar name={member.name} email={member.email} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.role}</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400 whitespace-nowrap">
                  {member.completionRate}% complete
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-2xl bg-white/80 dark:bg-slate-900/50 p-3 border border-slate-100 dark:border-slate-700">
                  <p className="font-semibold text-slate-600 dark:text-slate-400 text-xs">Projects</p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{member.assignedProjects}</p>
                </div>
                <div className="rounded-2xl bg-white/80 dark:bg-slate-900/50 p-3 border border-slate-100 dark:border-slate-700">
                  <p className="font-semibold text-slate-600 dark:text-slate-400 text-xs">Tasks</p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{member.assignedTasks}</p>
                </div>
                <div className="rounded-2xl bg-white/80 dark:bg-slate-900/50 p-3 border border-slate-100 dark:border-slate-700">
                  <p className="font-semibold text-slate-600 dark:text-slate-400 text-xs">Completed</p>
                  <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{member.completedTasks}</p>
                </div>
              </div>
              <div className="mt-4 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${member.completionRate}%` }}
                  transition={{ duration: 0.7 }}
                  className="h-2 rounded-full bg-gradient-to-r from-primary-600 to-accent-500"
                />
              </div>
            </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
