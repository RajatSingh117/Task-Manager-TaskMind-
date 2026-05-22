import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';
import { cn } from '../lib/cn';

export const StatCard = ({ title, value, icon: Icon, gradient, trend, index = 0, sparkline }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="card-glass card-glow card-hover p-6 group relative overflow-hidden"
    >
      <div className={cn('absolute -right-6 -top-6 h-28 w-28 rounded-full blur-2xl opacity-40 group-hover:opacity-70 transition-opacity', gradient)} />
      <div className="relative flex items-start justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            <AnimatedCounter value={value} />
          </p>
          {trend && (
            <div className="flex items-center gap-1.5 pt-0.5">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{trend}</span>
            </div>
          )}
          {sparkline && (
            <div className="flex items-end gap-1 h-8 pt-2">
              {sparkline.map((height, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-gradient-to-t from-primary-600 to-accent-400 opacity-70 group-hover:opacity-100 transition-opacity"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          )}
        </div>
        <motion.div
          whileHover={{ rotate: 8, scale: 1.1 }}
          className={cn('p-3.5 rounded-2xl shadow-lg ring-1 ring-white/20 dark:ring-white/10', gradient)}
        >
          <Icon className="h-6 w-6 text-white" />
        </motion.div>
      </div>
    </motion.div>
  );
};
