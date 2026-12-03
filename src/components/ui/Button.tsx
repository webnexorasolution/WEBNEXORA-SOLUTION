import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, disabled, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center font-body font-bold uppercase transition-all duration-300 focus-visible:outline-1 focus-visible:outline-accent disabled:opacity-30 disabled:pointer-events-none cursor-pointer";
    
    const variants = {
      primary: "btn-editorial-gold rounded-none",
      secondary: "bg-transparent hover:bg-white/5 text-text border border-line hover:border-accent tracking-widest rounded-none",
      outline: "bg-transparent hover:bg-accent/10 text-accent border border-accent/40 hover:border-accent tracking-widest rounded-none",
      ghost: "bg-transparent hover:bg-white/5 text-muted hover:text-text tracking-wider rounded-none",
    };

    const sizes = {
      sm: "text-[11px] tracking-widest px-4 py-2 gap-1.5",
      md: "text-xs tracking-widest px-6 py-3 gap-2",
      lg: "text-xs sm:text-sm tracking-widest px-8 py-4 gap-2.5",
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
