import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'framer-motion';
import { useChartTheme } from '../../hooks/useChartTheme';
import { cn } from '../../lib/cn';

const ChartShell = ({ title, subtitle, children, className }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    className={cn('card-glass p-6', className)}
  >
    <div className="mb-5">
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
      {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
    </div>
    <div className="h-[260px] w-full">{children}</div>
  </motion.div>
);

const ChartTooltip = ({ active, payload, label, chartTheme }) => {
  if (!active || !payload?.length) return null;

  return (
    <div
      className="rounded-xl border px-3 py-2 text-xs shadow-xl"
      style={{
        background: chartTheme.tooltipBg,
        borderColor: chartTheme.tooltipBorder,
        color: chartTheme.tooltipText,
      }}
    >
      {label && <p className="font-semibold mb-1">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color || entry.fill }} />
          {entry.name}: <span className="font-bold">{entry.value}</span>
        </p>
      ))}
    </div>
  );
};

export const TaskStatusPieChart = ({ data }) => {
  const chartTheme = useChartTheme();

  return (
    <ChartShell title="Task Status Mix" subtitle="Distribution across all tasks">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={92}
            paddingAngle={3}
            animationDuration={900}
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={chartTheme.colors[index % chartTheme.colors.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip chartTheme={chartTheme} />} />
        </PieChart>
      </ResponsiveContainer>
    </ChartShell>
  );
};

export const ProjectProgressBarChart = ({ data }) => {
  const chartTheme = useChartTheme();

  return (
    <ChartShell title="Project Progress" subtitle="Completion by initiative">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
          <XAxis dataKey="name" tick={{ fill: chartTheme.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: chartTheme.axis, fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
          <Tooltip content={<ChartTooltip chartTheme={chartTheme} />} />
          <Bar dataKey="progress" name="Progress %" radius={[10, 10, 0, 0]} animationDuration={900}>
            {data.map((_, index) => (
              <Cell key={index} fill={chartTheme.colors[index % chartTheme.colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
};

export const WeeklyProductivityLineChart = ({ data }) => {
  const chartTheme = useChartTheme();

  return (
    <ChartShell title="Weekly Productivity" subtitle="Tasks due by weekday">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
          <XAxis dataKey="day" tick={{ fill: chartTheme.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: chartTheme.axis, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip content={<ChartTooltip chartTheme={chartTheme} />} />
          <Line
            type="monotone"
            dataKey="tasks"
            name="Tasks"
            stroke={chartTheme.primary}
            strokeWidth={3}
            dot={{ r: 4, fill: chartTheme.primary, strokeWidth: 0 }}
            activeDot={{ r: 6, fill: chartTheme.accent }}
            animationDuration={900}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartShell>
  );
};

export const CompletedTasksAreaChart = ({ data }) => {
  const chartTheme = useChartTheme();

  return (
    <ChartShell title="Completed Tasks Trend" subtitle="Cumulative completion momentum">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={chartTheme.primary} stopOpacity={0.45} />
              <stop offset="100%" stopColor={chartTheme.primary} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} vertical={false} />
          <XAxis dataKey="week" tick={{ fill: chartTheme.axis, fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: chartTheme.axis, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip content={<ChartTooltip chartTheme={chartTheme} />} />
          <Area
            type="monotone"
            dataKey="completed"
            name="Completed"
            stroke={chartTheme.primary}
            fill="url(#completedGradient)"
            strokeWidth={2.5}
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartShell>
  );
};
