import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
  requiredIndicator?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', error, label, requiredIndicator, id, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[11px] font-mono uppercase tracking-widest text-muted mb-2"
          >
            {label}
            {requiredIndicator && <span className="text-accent ml-1 font-bold">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={cn(
            "w-full bg-[#141418] border border-line rounded-none px-4 py-3.5 text-text placeholder-muted/40 text-sm focus:border-accent focus:outline-none transition-colors",
            error && "border-rose-500 focus:border-rose-500",
            className
          )}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} role="alert" className="mt-1.5 text-xs text-rose-400 font-mono">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
