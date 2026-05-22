import { cn } from '../lib/cn';
import { getAvatarGradient, getInitials } from '../lib/avatar';

const sizeClasses = {
  xs: 'h-5 w-5 text-[9px] rounded-md',
  sm: 'h-7 w-7 text-[10px] rounded-lg',
  md: 'h-9 w-9 text-xs rounded-xl',
  lg: 'h-12 w-12 text-sm rounded-2xl',
};

export const UserAvatar = ({ name, email, size = 'md', className, title }) => {
  const label = name || email || 'User';
  const initials = getInitials(name, email);
  const gradient = getAvatarGradient(label);

  return (
    <div
      title={title || label}
      aria-label={label}
      className={cn(
        'inline-flex flex-shrink-0 items-center justify-center font-bold text-white bg-gradient-to-br ring-2 ring-white/80 dark:ring-slate-900/80 shadow-sm',
        sizeClasses[size] || sizeClasses.md,
        gradient,
        className
      )}
    >
      {initials}
    </div>
  );
};
