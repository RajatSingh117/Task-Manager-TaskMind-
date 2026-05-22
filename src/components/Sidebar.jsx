import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  BarChart3,
  Settings2,
  X,
  LogOut,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { BrandLogo } from './BrandLogo';
import { UserAvatar } from './UserAvatar';
import { cn } from '../lib/cn';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Projects', path: '/projects', icon: FolderKanban },
  { name: 'Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Team', path: '/team', icon: Users },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'Settings', path: '/settings', icon: Settings2 },
];

export const Sidebar = ({ isOpen, setOpen, collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const { closeTaskDetail } = useTasks();

  const handleNavigate = (path) => {
    closeTaskDetail();
    setOpen(false);
    navigate(path);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/70 dark:border-slate-700/60 glass transition-transform duration-300 ease-out lg:static lg:translate-x-0 lg:z-auto',
          collapsed ? 'w-[76px]' : 'w-64',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-100/80 dark:border-slate-700/60 flex-shrink-0">
          <div className={cn('overflow-hidden', collapsed ? 'flex justify-center w-full' : '')}>
            {collapsed ? (
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-600 via-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                <CheckSquare className="h-4.5 w-4.5 text-white" />
              </div>
            ) : (
              <BrandLogo size="md" />
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-5 px-2">
          {!collapsed && (
            <p className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Menu</p>
          )}
          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => handleNavigate(item.path)}
                  title={collapsed ? item.name : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'w-full group relative flex items-center gap-3 px-3 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 cursor-pointer',
                    collapsed && 'justify-center px-2',
                    active
                      ? 'bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 text-white shadow-lg shadow-primary-500/25'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  )}
                >
                  <Icon
                    className={cn(
                      'relative z-10 flex-shrink-0 h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110',
                      active ? 'text-white' : 'text-slate-400 group-hover:text-primary-500'
                    )}
                  />
                  {!collapsed && <span className="relative z-10">{item.name}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex-shrink-0 border-t border-slate-100/80 dark:border-slate-700/60 p-3 space-y-2">
          {setCollapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex w-full items-center justify-center gap-2 py-2 rounded-xl text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/10 transition-colors"
            >
              <ChevronLeft className={cn('h-4 w-4 transition-transform', collapsed && 'rotate-180')} />
              {!collapsed && <span className="text-xs font-semibold">Collapse</span>}
            </button>
          )}

          <div
            className={cn(
              'flex items-center gap-3 p-2 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50',
              collapsed && 'justify-center'
            )}
          >
            <UserAvatar name={user?.name} email={user?.email} size="md" />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                  <span
                    className={cn(
                      'inline-block h-1.5 w-1.5 rounded-full',
                      isAdmin ? 'bg-amber-400' : 'bg-emerald-400'
                    )}
                  />
                  {user?.role}
                </p>
              </div>
            )}
            {!collapsed && (
              <button
                type="button"
                onClick={logout}
                className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
