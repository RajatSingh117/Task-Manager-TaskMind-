import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useClickOutside } from '../hooks/useClickOutside';
import { Menu, Bell, Search, LogOut, ChevronDown, Sun, Moon } from 'lucide-react';
import { UserAvatar } from './UserAvatar';
import { cn } from '../lib/cn';

export const Navbar = ({ toggleSidebar, sidebarCollapsed, onToggleCollapse }) => {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const closeDropdown = useCallback(() => setDropdownOpen(false), []);
  const dropdownRef = useClickOutside(closeDropdown);
  const notifRef = useClickOutside(() => setNotifOpen(false));

  return (
    <nav className="glass border-b border-slate-200/60 dark:border-slate-700/50 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-20 w-full sticky top-0">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-2.5 rounded-xl text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-2.5 rounded-xl text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-all"
            aria-label="Collapse sidebar"
          >
            <Menu className={cn('h-5 w-5 transition-transform', sidebarCollapsed && 'rotate-180')} />
          </button>
        )}

        <div className="hidden md:flex items-center relative group">
          <Search className="absolute left-3.5 h-4 w-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
          <input
            type="text"
            placeholder="Search tasks, projects..."
            className="w-72 lg:w-80 pl-10 pr-4 py-2.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 border border-transparent text-sm text-slate-700 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-primary-400/50 focus:ring-2 focus:ring-primary-500/20 transition-all duration-300"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className="p-2.5 rounded-xl text-slate-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 border border-transparent hover:border-primary-200/50 dark:hover:border-primary-500/30 transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </motion.button>

        <div className="relative" ref={notifRef}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900 animate-pulse" />
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="absolute right-0 mt-2 w-72 rounded-2xl card-glass py-2 z-50"
              >
                <p className="px-4 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">Notifications</p>
                <div className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-700">
                  3 tasks due this week
                </div>
                <div className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-700">
                  Website Redesign reached 65%
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative" ref={dropdownRef}>
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 pl-1.5 pr-3 rounded-2xl hover:bg-slate-100/80 dark:hover:bg-slate-800/80 border border-transparent hover:border-slate-200/80 dark:hover:border-slate-600/50 transition-all"
          >
            <UserAvatar name={user?.name} email={user?.email} size="md" />
            <div className="hidden md:block text-left">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">{user?.name}</p>
              <p className="text-[11px] text-slate-400 leading-tight">{user?.role}</p>
            </div>
            <ChevronDown className={cn('hidden md:block h-4 w-4 text-slate-400 transition-transform duration-300', dropdownOpen && 'rotate-180')} />
          </motion.button>

          <AnimatePresence>
            {dropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="absolute right-0 mt-2 w-60 rounded-2xl card-glass py-1 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-br from-primary-500/5 to-accent-500/5">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{user?.name}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email}</p>
                  <span
                    className={cn(
                      'inline-flex items-center mt-2 px-2.5 py-0.5 text-xs font-bold rounded-full',
                      isAdmin
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-300/50'
                        : 'bg-primary-500/15 text-primary-700 dark:text-primary-300 border border-primary-300/50'
                    )}
                  >
                    {user?.role}
                  </span>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
};
