import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  containerClassName?: string
  leftElement?: ReactNode
  rightElement?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      label,
      hint,
      error,
      id,
      className,
      containerClassName,
      leftElement,
      rightElement,
      ...props
    },
    ref,
  ) {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const describedBy = error
      ? `${inputId}-error`
      : hint
        ? `${inputId}-hint`
        : undefined

    return (
      <div className={cn('space-y-1.5', containerClassName)}>
        {label ? (
          <label
            htmlFor={inputId}
            className="block text-sm font-semibold text-foreground"
          >
            {label}
          </label>
        ) : null}

        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'h-11 w-full rounded-xl border bg-card px-3.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70',
              leftElement && 'pl-10',
              rightElement && 'pr-11',
              error
                ? 'border-destructive'
                : 'border-border hover:border-primary/40',
              className,
            )}
            {...props}
          />

          {leftElement ? (
            <div className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground">
              {leftElement}
            </div>
          ) : null}

          {rightElement ? (
            <div className="absolute top-1/2 right-1.5 -translate-y-1/2">
              {rightElement}
            </div>
          ) : null}
        </div>

        {hint && !error ? (
          <p id={`${inputId}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        ) : null}

        {error ? (
          <p
            id={`${inputId}-error`}
            className="text-xs font-medium text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>
    )
  },
)
