import * as React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={twMerge(
          clsx(
            'inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95 disabled:pointer-events-none disabled:opacity-50',
            {
              // Variants
              'bg-primary text-white hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 focus:ring-primary':
                variant === 'primary',
              'bg-accent text-white hover:opacity-95 hover:shadow-lg hover:shadow-accent/20 focus:ring-accent':
                variant === 'secondary',
              'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:text-slate-900 focus:ring-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200':
                variant === 'outline',
              'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200':
                variant === 'ghost',
              'bg-danger text-white hover:opacity-90 hover:shadow-lg hover:shadow-danger/20 focus:ring-danger':
                variant === 'danger',

              // Sizes
              'px-3 py-1.5 text-sm': size === 'sm',
              'px-4 py-2.5 text-base': size === 'md',
              'px-6 py-3.5 text-lg': size === 'lg',
            },
          ),
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              className="-ml-1 mr-2 h-4.5 w-4.5 animate-spin text-current"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Loading...
          </>
        ) : (
          children
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';
