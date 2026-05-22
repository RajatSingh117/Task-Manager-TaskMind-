import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { fetchProjectsApi } from '../services/projectService';
import { useTasks } from '../context/TaskContext';
import { useUsers } from '../context/UserContext';
import { StatCard } from '../components/StatCard';
import { TaskCard } from '../components/TaskCard';
import { StatusBadge } from '../components/StatusBadge';
import { SkeletonStat, SkeletonCard } from '../components/Skeleton';
import {
  TaskStatusPieChart,
  ProjectProgressBarChart,
  WeeklyProductivityLineChart,
  CompletedTasksAreaChart,
} from '../components/charts/DashboardCharts';
import { useAuth } from '../context/AuthContext';
import {
  CheckSquare,
  Clock,
  AlertTriangle,
  ListTodo,
  ArrowRight,
  TrendingUp,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard = () => {
  const { user } = useAuth();
  const { users: allUsers, getUserById } = useUsers();
  const { stats, tasks: allTasks, openTaskDetail } = useTasks();
  const [loading, setLoading] = useState(true);
  const [allProjects, setAllProjects] = useState([]);

  useEffect(() => {
    const loadProjects = async () => {
      try {
        const data = await fetchProjectsApi();
        setAllProjects(data || []);
      } catch (err) {
        console.error('Failed to fetch projects', err);
      }
      setLoading(false);
    };
    loadProjects();
  }, []);

  const recentTasks = allTasks.slice(0, 4);

  const memberPerformance = allUsers.map((member) => {
    const uid = String(member.id || member._id);
    const memberTasks = allTasks.filter(
      (task) => String(task.assigneeId?._id || task.assigneeId?.id || task.assigneeId) === uid
    );
    const completedCount = memberTasks.filter((task) => task.status === 'Completed').length;
    return {
      name: member.name,
      completionRate: memberTasks.length ? Math.round((completedCount / memberTasks.length) * 100) : 0,
    };
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingDeadlines = allTasks
    .filter((task) => {
      const due = new Date(task.dueDate);
      due.setHours(0, 0, 0, 0);
      const diff = Math.round((due - today) / (1000 * 60 * 60 * 24));
      return diff >= 0 && diff <= 14;
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const chartData = useMemo(() => {
    const pieData = [
      { name: 'Completed', value: stats.completedTasks },
      { name: 'In Progress', value: stats.inProgressTasks },
      { name: 'Review', value: stats.reviewTasks },
      { name: 'Todo', value: stats.todoTasks },
    ].filter((d) => d.value > 0);

    const barData = allProjects.map((p) => ({
      name: p.title.length > 14 ? `${p.title.slice(0, 14)}…` : p.title,
      progress: p.progress,
    }));

    // Weekly Productivity (Tasks active/updated in the last 7 days)
    const lineData = [];
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    
    for (let i = 6; i >= 0; i--) {
      const dStart = new Date(today);
      dStart.setDate(dStart.getDate() - i);
      dStart.setHours(0, 0, 0, 0);
      
      const dEnd = new Date(dStart);
      dEnd.setHours(23, 59, 59, 999);

      const count = allTasks.filter((t) => {
        const tDate = new Date(t.updatedAt || t.createdAt);
        return tDate >= dStart && tDate <= dEnd;
      }).length;

      lineData.push({
        day: dStart.toLocaleDateString('en-US', { weekday: 'short' }),
        tasks: count
      });
    }

    // Completed Tasks Trend (Cumulative completed tasks over the last 6 weeks)
    const areaData = [];
    const sixWeeksAgo = new Date(today);
    sixWeeksAgo.setDate(sixWeeksAgo.getDate() - 42);

    let runningCompleted = allTasks.filter((t) => 
      t.status === 'Completed' && new Date(t.updatedAt || t.createdAt) < sixWeeksAgo
    ).length;

    for (let i = 5; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - (i * 7 + 6));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() - (i * 7));
      weekEnd.setHours(23, 59, 59, 999);

      const countThisWeek = allTasks.filter((t) => {
        if (t.status !== 'Completed') return false;
        const d = new Date(t.updatedAt || t.createdAt);
        return d >= weekStart && d <= weekEnd;
      }).length;

      runningCompleted += countThisWeek;
      
      areaData.push({ 
        week: i === 0 ? 'Current' : `W-${i}`, 
        completed: runningCompleted 
      });
    }

    return { pieData, barData, lineData, areaData };
  }, [stats, allTasks, allProjects]);

  const avgProgress = Math.round(
    allProjects.reduce((acc, project) => acc + project.progress, 0) / allProjects.length
  );

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between sm:items-end gap-3"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-primary-500" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
              Workspace
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Welcome to <span className="gradient-text">TaskMind</span>, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Here&apos;s what&apos;s happening with your projects today.
          </p>
        </div>
        <p className="text-xs text-slate-400 font-semibold px-3 py-2 rounded-xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/50">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Tasks"
              value={stats.totalTasks}
              icon={ListTodo}
              gradient="bg-gradient-to-br from-primary-600 to-primary-400"
              trend="+2 this week"
              index={0}
              sparkline={[40, 65, 45, 80, 55, 90, 70]}
            />
            <StatCard
              title="Completed"
              value={stats.completedTasks}
              icon={CheckSquare}
              gradient="bg-gradient-to-br from-emerald-600 to-teal-400"
              trend={`${stats.totalTasks ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}% rate`}
              index={1}
              sparkline={[30, 50, 70, 60, 85, 75, 95]}
            />
            <StatCard
              title="In Progress"
              value={stats.inProgressTasks}
              icon={Clock}
              gradient="bg-gradient-to-br from-blue-600 to-cyan-400"
              index={2}
              sparkline={[55, 45, 60, 50, 65, 40, 58]}
            />
            <StatCard
              title="Overdue"
              value={stats.overdueTasks}
              icon={AlertTriangle}
              gradient="bg-gradient-to-br from-red-600 to-orange-400"
              index={3}
              sparkline={[20, 35, 25, 40, 30, 45, 28]}
            />
          </>
        )}
      </div>

      {!loading && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <TaskStatusPieChart data={chartData.pieData} />
          <ProjectProgressBarChart data={chartData.barData} />
          <WeeklyProductivityLineChart data={chartData.lineData} />
          <CompletedTasksAreaChart data={chartData.areaData} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card-glass p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Team Productivity</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Member completion rates</p>
            </div>
            <TrendingUp className="h-5 w-5 text-primary-500" />
          </div>
          <div className="space-y-4">
            {memberPerformance.map((member) => (
              <div key={member.name}>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-slate-600 dark:text-slate-300">{member.name}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{member.completionRate}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${member.completionRate}%` }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="h-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-glass p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Upcoming Deadlines</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Next two weeks</p>
            </div>
            <Clock className="h-5 w-5 text-amber-500" />
          </div>
          <div className="space-y-3">
            {upcomingDeadlines.length ? (
              upcomingDeadlines.map((task) => (
                <div
                  key={task.id}
                  className="rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 p-4 hover:border-primary-300/50 dark:hover:border-primary-500/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{task.title}</div>
                    <span className="text-xs font-medium text-primary-600 dark:text-primary-400">{task.dueDate}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{getUserById(task.assigneeId)?.name || 'Unassigned'}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No deadlines in the next two weeks.</p>
            )}
          </div>
        </div>

        <div className="card-glass p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Quick Insights</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Today&apos;s snapshot</p>
            </div>
            <BarChart3 className="h-5 w-5 text-slate-500" />
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-primary-500/10 to-accent-500/10 border border-primary-200/30 dark:border-primary-500/20 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Completed</p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {recentTasks.filter((task) => task.status === 'Completed').length}
              </p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-200/30 dark:border-emerald-500/20 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Avg. progress</p>
              <p className="mt-2 text-3xl font-bold gradient-text">{avgProgress}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card-glass p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Project Progress</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Active initiatives</p>
            </div>
            <Link
              to="/projects"
              className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 flex items-center gap-1 transition-colors"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-5">
            {allProjects.map((project) => (
              <div key={project.id || project._id} className="group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-primary-600 transition-colors">
                      {project.title}
                    </h3>
                    <StatusBadge status={project.status} showDot={false} />
                  </div>
                  <span className="text-xs font-bold text-primary-600 dark:text-primary-400">{project.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${project.progress}%` }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className={`h-2.5 rounded-full bg-gradient-to-r ${
                      project.progress === 100
                        ? 'from-emerald-500 to-teal-400'
                        : project.progress >= 50
                          ? 'from-primary-600 to-accent-500'
                          : 'from-amber-500 to-orange-400'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-glass p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-5">Task Distribution</h2>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-8 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {[
                { label: 'Completed', count: stats.completedTasks, color: 'bg-emerald-500' },
                { label: 'In Progress', count: stats.inProgressTasks, color: 'bg-blue-500' },
                { label: 'Review', count: stats.reviewTasks, color: 'bg-violet-500' },
                { label: 'Todo', count: stats.todoTasks, color: 'bg-slate-400' },
                { label: 'Overdue', count: stats.overdueTasks, color: 'bg-red-500' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className={`h-2.5 w-2.5 rounded-full ${item.color} shadow-sm`} />
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                      <span className="font-bold text-slate-900 dark:text-white">{item.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`${item.color} h-2 rounded-full transition-all duration-700`}
                        style={{ width: `${stats.totalTasks > 0 ? (item.count / stats.totalTasks) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-between">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Completion Rate</span>
                <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card-glass overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100/80 dark:border-slate-700/60 flex justify-between items-center bg-gradient-to-r from-primary-500/5 to-accent-500/5">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Recent Tasks</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Latest updates</p>
          </div>
          <Link
            to="/tasks"
            className="text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-primary-500 flex items-center gap-1"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="p-5">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentTasks.map((task, i) => (
                <TaskCard 
                  key={task.id || task._id} 
                  task={task} 
                  index={i} 
                  onSelect={openTaskDetail} 
                  project={allProjects.find(p => String(p.id || p._id) === String(task.projectId))}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
