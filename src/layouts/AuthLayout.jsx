import { Outlet, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Zap, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

const highlights = [
  { icon: Zap, text: 'Real-time task tracking' },
  { icon: Shield, text: 'Role-based team access' },
  { icon: Sparkles, text: 'Premium analytics dashboard' },
];

export const AuthLayout = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="h-10 w-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-950 text-white overflow-hidden">
      <div className="relative hidden lg:flex flex-col justify-between p-12 mesh-bg overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/90 via-slate-950/80 to-accent-900/70" />
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-20 right-16 h-64 w-64 rounded-full bg-primary-500/30 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 14, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-24 left-10 h-48 w-48 rounded-full bg-accent-500/25 blur-3xl"
        />

        <div className="relative z-10">
          <BrandLogo size="lg" />
        </div>

        <div className="relative z-10 space-y-8 max-w-lg">
          <h1 className="text-4xl xl:text-5xl font-bold leading-tight">
            Ship projects faster with a{' '}
            <span className="bg-gradient-to-r from-primary-300 via-accent-300 to-cyan-300 bg-clip-text text-transparent">
              premium workspace
            </span>
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed">
            Modern task management built for high-performing teams. Track progress, collaborate, and deliver on time.
          </p>
          <ul className="space-y-4">
            {highlights.map(({ icon: Icon, text }, i) => (
              <motion.li
                key={text}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3 text-slate-200"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur border border-white/10">
                  <Icon className="h-5 w-5 text-primary-300" />
                </span>
                {text}
              </motion.li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-sm text-slate-400">Focused productivity for modern teams</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10 bg-slate-50 dark:bg-slate-950 relative">
        <div className="absolute inset-0 lg:hidden mesh-bg opacity-30 dark:opacity-50" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative w-full max-w-md"
        >
          <div className="lg:hidden flex justify-center mb-8">
            <BrandLogo size="lg" />
          </div>

          <div className="card-glass rounded-3xl p-8 sm:p-10 shadow-2xl shadow-primary-500/10">
            <div className="text-center mb-8 lg:hidden">
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Sign in to your workspace</p>
            </div>
            <Outlet />
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">
            TaskMind demo — admin@example.com or member@example.com / password
          </p>
        </motion.div>
      </div>
    </div>
  );
};
