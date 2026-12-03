import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  hoverEffect = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        "editorial-frame p-6 sm:p-8 transition-all duration-300",
        hoverEffect && "hover:border-accent/60 hover:bg-[#16161c] group",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
