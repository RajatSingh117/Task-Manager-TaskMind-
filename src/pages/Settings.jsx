import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Settings2, Shield, Bell, CreditCard } from 'lucide-react';

const SETTINGS_KEY = 'taskmind-settings';
const LEGACY_SETTINGS_KEY = 'taskflow-settings';

const defaultSettings = {
  theme: 'Light',
  startupView: '/dashboard',
  emailAlerts: true,
  projectSummaries: true,
};

const loadStoredSettings = () => {
  const stored = localStorage.getItem(SETTINGS_KEY) || localStorage.getItem(LEGACY_SETTINGS_KEY);
  if (!stored) return defaultSettings;

  try {
    return { ...defaultSettings, ...JSON.parse(stored) };
  } catch {
    localStorage.removeItem(SETTINGS_KEY);
    return defaultSettings;
  }
};

export const Settings = () => {
  const { user } = useAuth();
  const { theme: appTheme, setTheme: setAppTheme } = useTheme();
  const { showToast } = useToast();
  const [initialSettings] = useState(loadStoredSettings);
  const [theme, setTheme] = useState(initialSettings.theme === 'Dark' ? 'Dark' : appTheme === 'dark' ? 'Dark' : 'Light');
  const [startupView, setStartupView] = useState(initialSettings.startupView);
  const [emailAlerts, setEmailAlerts] = useState(initialSettings.emailAlerts);
  const [projectSummaries, setProjectSummaries] = useState(initialSettings.projectSummaries);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setAppTheme(theme === 'Dark' ? 'dark' : 'light');
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ theme, startupView, emailAlerts, projectSummaries })
    );
    setSaved(true);
    showToast('Settings saved successfully');
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-end">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Settings <span className="gradient-text">Studio</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
            Manage your workspace preferences, security settings, and notification options.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-medium">Account: {user?.email}</div>
      </div>

      <form id="settings-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card-glass p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Settings2 className="h-4 w-4 text-primary-600" />
            <h2 className="text-base font-semibold text-slate-800">Workspace Preferences</h2>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-4">
              <label className="text-sm font-semibold text-slate-900 dark:text-slate-100 block mb-2">Theme</label>
              <select
                value={theme}
                onChange={(event) => setTheme(event.target.value)}
                className="input-field"
              >
                <option>Light</option>
                <option>Dark</option>
              </select>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 p-4">
              <label className="text-sm font-semibold text-slate-900 dark:text-slate-100 block mb-2">Default startup page</label>
              <select
                value={startupView}
                onChange={(event) => setStartupView(event.target.value)}
                className="input-field"
              >
                <option value="/dashboard">Dashboard</option>
                <option value="/projects">Projects</option>
                <option value="/tasks">Tasks</option>
                <option value="/team">Team</option>
                <option value="/analytics">Analytics</option>
              </select>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card-glass p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Shield className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-semibold text-slate-800">Security</h2>
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">Account protection</p>
              <p className="text-sm text-slate-500 mt-1">Two-factor authentication is available for your account.</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">Session timeout</p>
              <p className="text-sm text-slate-500 mt-1">Keep your session secure by signing out automatically after inactivity.</p>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card-glass p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Bell className="h-4 w-4 text-amber-600" />
            <h2 className="text-base font-semibold text-slate-800">Notifications</h2>
          </div>
          <div className="space-y-4">
            <label className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-slate-900">Email alerts</p>
                <p className="text-sm text-slate-500 mt-1">Receive updates when tasks are assigned or deadlines change.</p>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(event) => setEmailAlerts(event.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-slate-900">Project summaries</p>
                <p className="text-sm text-slate-500 mt-1">Weekly project summaries are sent to your inbox.</p>
              </div>
              <input
                type="checkbox"
                checked={projectSummaries}
                onChange={(event) => setProjectSummaries(event.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
            </label>
          </div>
        </motion.div>
      </form>

      <div className="card-glass p-6 space-y-4">
        <div className="flex items-center gap-3">
          <CreditCard className="h-4 w-4 text-slate-600" />
          <h2 className="text-base font-semibold text-slate-800">Billing & plan</h2>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">Current plan</p>
          <p className="text-sm text-slate-500 mt-1">Team Basic plan with unlimited project boards.</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
        <div>
          <p className="text-sm text-slate-500">Your preferences are saved in this browser.</p>
          {saved && <p className="text-sm text-emerald-600 mt-2">Settings saved successfully.</p>}
        </div>
        <button
          type="submit"
          form="settings-form"
          className="btn-primary inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold"
        >
          Save settings
        </button>
      </div>
    </div>
  );
};
