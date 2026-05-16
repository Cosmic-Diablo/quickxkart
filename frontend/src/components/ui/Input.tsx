import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string | undefined;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    leftIcon,
    rightIcon,
    className,
    containerClassName,
    id,
    type = 'text',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const describedBy: string[] = [];
  if (hint) describedBy.push(`${inputId}-hint`);
  if (error) describedBy.push(`${inputId}-error`);

  return (
    <div className={cn('flex flex-col gap-2', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[11px] font-[family-name:var(--font-label)] uppercase tracking-[0.12em] text-[color:var(--color-text-secondary)]"
        >
          {label}
        </label>
      )}
      <div
        className={cn(
          'group relative flex items-center rounded-md border bg-white/[0.03] transition-colors duration-200',
          error
            ? 'border-[color:var(--color-error)]/60'
            : 'border-white/10 focus-within:border-[color:var(--color-brand-magenta)]/70',
          'focus-within:bg-white/[0.05]'
        )}
      >
        {leftIcon && (
          <span className="pl-4 text-[color:var(--color-text-muted)]" aria-hidden>
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          type={type}
          aria-invalid={!!error}
          aria-describedby={describedBy.join(' ') || undefined}
          className={cn(
            'flex-1 bg-transparent px-4 py-3 text-[15px] text-white placeholder:text-[color:var(--color-text-muted)] outline-none',
            leftIcon && 'pl-2.5',
            rightIcon && 'pr-2.5',
            className
          )}
          {...rest}
        />
        {rightIcon && (
          <span className="pr-4 text-[color:var(--color-text-muted)]" aria-hidden>
            {rightIcon}
          </span>
        )}
      </div>
      {hint && !error && (
        <p id={`${inputId}-hint`} className="text-xs text-[color:var(--color-text-muted)]">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="text-xs text-[color:var(--color-error)]"
        >
          {error}
        </p>
      )}
    </div>
  );
});
