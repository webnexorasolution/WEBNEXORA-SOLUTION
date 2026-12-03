import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'accent' | 'outline' | 'sample' | 'mono';
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  dot = false,
  children,
  ...props
}) => {
  const baseStyles = "inline-flex items-center gap-2 text-[10px] font-mono tracking-widest uppercase px-3 py-1 transition-all";

  const variants = {
    default: "bg-white/[0.03] text-muted border border-line",
    accent: "bg-accent/10 text-accent border border-accent/30",
    outline: "bg-transparent text-text border border-line",
    sample: "bg-amber-400/10 text-amber-300 border border-amber-400/30",
    mono: "bg-white/[0.04] text-text border border-line",
  };

  return (
    <span className={cn(baseStyles, variants[variant], className)} {...props}>
      {dot && (
        <span
          className={cn(
            "w-1.5 h-1.5 rounded-full shrink-0",
            variant === 'accent' ? "bg-accent animate-pulse" : variant === 'sample' ? "bg-amber-400" : "bg-emerald-400"
          )}
        />
      )}
      {children}
    </span>
  );
};
