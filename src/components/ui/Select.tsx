import React from 'react';
import { cn } from '@/lib/utils';
import { IconChevronDown } from '@/components/icons';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  error?: string;
  label?: string;
  requiredIndicator?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, options, error, label, requiredIndicator, id, ...props }, ref) => {
    const selectId = id || props.name;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-[11px] font-mono uppercase tracking-widest text-muted mb-2"
          >
            {label}
            {requiredIndicator && <span className="text-accent ml-1 font-bold">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={!!error}
            aria-describedby={error ? `${selectId}-error` : undefined}
            className={cn(
              "w-full appearance-none bg-[#141418] border border-line rounded-none px-4 py-3.5 pr-10 text-text text-sm focus:border-accent focus:outline-none transition-colors cursor-pointer",
              error && "border-rose-500 focus:border-rose-500",
              className
            )}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value} className="bg-[#141418] text-text py-2">
                {option.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted">
            <IconChevronDown size={18} />
          </div>
        </div>
        {error && (
          <p id={`${selectId}-error`} role="alert" className="mt-1.5 text-xs text-rose-400 font-mono">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
