import { CheckSquare } from 'lucide-react';
import { cn } from '../lib/cn';

export const BrandLogo = ({ showIcon = true, size = 'md', className }) => {
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-base';
  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'sm' ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5';
  const boxSize = size === 'lg' ? 'h-12 w-12' : size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      {showIcon && (
        <div
          className={cn(
            'rounded-xl bg-gradient-to-br from-primary-600 via-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/30 flex-shrink-0',
            boxSize
          )}
        >
          <CheckSquare className={cn('text-white', iconSize)} />
        </div>
      )}
      <span className={cn('font-bold tracking-tight whitespace-nowrap', textSize)}>
        <span className="gradient-text">Task</span>
        <span className="text-slate-900 dark:text-white">Mind</span>
      </span>
    </div>
  );
};
