import { useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';

export const useChartTheme = () => {
  const { isDark } = useTheme();

  return useMemo(
    () => ({
      grid: isDark ? '#334155' : '#e2e8f0',
      axis: isDark ? '#64748b' : '#94a3b8',
      tooltipBg: isDark ? '#0f172a' : '#ffffff',
      tooltipBorder: isDark ? '#334155' : '#e2e8f0',
      tooltipText: isDark ? '#f1f5f9' : '#0f172a',
      colors: ['#6366f1', '#8b5cf6', '#22d3ee', '#34d399', '#fbbf24', '#f472b6'],
      primary: '#6366f1',
      accent: '#8b5cf6',
      success: '#34d399',
      warning: '#fbbf24',
      danger: '#f87171',
    }),
    [isDark]
  );
};
