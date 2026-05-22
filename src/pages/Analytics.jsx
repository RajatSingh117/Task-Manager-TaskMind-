import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchProjectsApi } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { normalizeTaskStatus } from '../lib/taskConstants';
import { TrendingUp, Activity, ShieldCheck, BarChart3 } from 'lucide-react';
import {
  TaskStatusPieChart,
  ProjectProgressBarChart,
  WeeklyProductivityLineChart,
  CompletedTasksAreaChart,
} from '../components/charts/DashboardCharts';

export const Analytics = () => {
  const { user } = useAuth();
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

  const statusCounts = tasks.reduce(
    (acc, task) => {
      const key = normalizeTaskStatus(task.status);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    { Completed: 0, 'In Progress': 0, Todo: 0, Review: 0 }
  );

  const activeProjects = projects.filter((project) => project.status !== 'Completed').length;
  const completionRate = tasks.length ? Math.round((statusCounts.Completed / tasks.length) * 100) : 0;
  const efficiencyScore = Math.min(100, completionRate + activeProjects * 4);

  const chartData = useMemo(() => {
    const pieData = Object.entries(statusCounts)
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0);

    const barData = projects.map((p) => ({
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

      const count = tasks.filter((t) => {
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

    let runningCompleted = tasks.filter((t) => 
      t.status === 'Completed' && new Date(t.updatedAt || t.createdAt) < sixWeeksAgo
    ).length;

    for (let i = 5; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - (i * 7 + 6));
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(today);
      weekEnd.setDate(weekEnd.getDate() - (i * 7));
      weekEnd.setHours(23, 59, 59, 999);

      const countThisWeek = tasks.filter((t) => {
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
  }, [statusCounts, tasks, projects]);

  const metrics = [
    { label: 'Completion Rate', value: `${completionRate}%`, icon: TrendingUp, color: 'from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400' },
    { label: 'Active Projects', value: activeProjects, icon: Activity, color: 'from-primary-500/20 to-accent-500/10 text-primary-600 dark:text-primary-400' },
    { label: 'Efficiency Score', value: `${efficiencyScore}%`, icon: ShieldCheck, color: 'from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400' },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Analytics <span className="gradient-text">Hub</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
          Deep insights for {user?.name} — project momentum and team efficiency.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {metrics.map(({ label, value, icon: Icon, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ y: -4, scale: 1.02 }}
            className={`card-glass p-6 bg-gradient-to-br ${color}`}
          >
            <div className="flex items-center gap-3 mb-3">
              <Icon className="h-5 w-5" />
              <h2 className="text-sm font-bold">{label}</h2>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <TaskStatusPieChart data={chartData.pieData} />
        <ProjectProgressBarChart data={chartData.barData} />
        <WeeklyProductivityLineChart data={chartData.lineData} />
        <CompletedTasksAreaChart data={chartData.areaData} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="card-glass p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="h-5 w-5 text-primary-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Task Status Breakdown</h2>
          </div>
          <div className="space-y-4">
            {Object.entries(statusCounts).map(([status, count]) => {
              const width = tasks.length ? Math.round((count / tasks.length) * 100) : 0;
              const color =
                status === 'Completed'
                  ? 'from-emerald-500 to-teal-400'
                  : status === 'In Progress'
                    ? 'from-blue-500 to-cyan-400'
                    : status === 'Review'
                      ? 'from-violet-500 to-purple-400'
                      : status === 'Todo'
                        ? 'from-slate-400 to-slate-500'
                        : 'from-amber-500 to-orange-400';
              return (
                <div key={status}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-600 dark:text-slate-300">{status}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{count}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${width}%` }}
                      transition={{ duration: 0.8 }}
                      className={`h-2.5 rounded-full bg-gradient-to-r ${color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-glass p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-5">Project Progress</h2>
          <div className="space-y-5">
            {projects.map((project) => (
              <div key={project.id || project._id || project.title}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-600 dark:text-slate-300">{project.title}</span>
                  <span className="font-bold text-primary-600 dark:text-primary-400">{project.progress}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${project.progress}%` }}
                    transition={{ duration: 0.9 }}
                    className="h-2.5 rounded-full bg-gradient-to-r from-primary-600 to-accent-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
