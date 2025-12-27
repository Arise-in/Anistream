import React, { forwardRef, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface TVFocusableProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'primary';
  size?: 'sm' | 'md' | 'lg';
  autoFocus?: boolean;
}

const TVFocusable = forwardRef<HTMLButtonElement, TVFocusableProps>(
  ({ children, className, variant = 'default', size = 'md', autoFocus, ...props }, ref) => {
    const internalRef = useRef<HTMLButtonElement>(null);
    const buttonRef = (ref as React.RefObject<HTMLButtonElement>) || internalRef;

    useEffect(() => {
      if (autoFocus && buttonRef.current) {
        buttonRef.current.focus();
      }
    }, [autoFocus, buttonRef]);

    const variants = {
      default: 'bg-secondary/50 hover:bg-secondary text-foreground border-border/50',
      glass: 'glass-card text-foreground',
      primary: 'bg-primary hover:bg-primary/90 text-primary-foreground',
    };

    const sizes = {
      sm: 'px-3 py-2 text-sm min-h-[40px]',
      md: 'px-4 py-3 text-base min-h-[48px]',
      lg: 'px-6 py-4 text-lg min-h-[56px]',
    };

    return (
      <button
        ref={buttonRef}
        className={cn(
          'tv-focusable rounded-xl border transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-primary focus:scale-105',
          'active:scale-95',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

TVFocusable.displayName = 'TVFocusable';

export default TVFocusable;
