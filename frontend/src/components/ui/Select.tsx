import {
  forwardRef,
  useId,
  type SelectHTMLAttributes,
} from 'react'
import { CaretDown } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

export interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  hint?: string
  error?: string
  containerClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      label,
      hint,
      error,
      id,
      className,
      containerClassName,
      children,
      ...props
    },
    ref,
  ) {
    const generatedId = useId()
    const selectId = id ?? generatedId
    const describedBy = error
      ? `${selectId}-error`
      : hint
        ? `${selectId}-hint`
        : undefined

    return (
      <div className={cn('space-y-1.5', containerClassName)}>
        {label ? (
          <label
            htmlFor={selectId}
            className="block text-sm font-semibold text-foreground"
          >
            {label}
          </label>
        ) : null}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'h-11 w-full appearance-none rounded-xl border bg-card px-3.5 pr-10 text-sm text-foreground transition-colors',
              error
                ? 'border-destructive'
                : 'border-border hover:border-primary/40',
              className,
            )}
            {...props}
          >
            {children}
          </select>

          <CaretDown
            className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        {hint && !error ? (
          <p id={`${selectId}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        ) : null}

        {error ? (
          <p
            id={`${selectId}-error`}
            className="text-xs font-medium text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>
    )
  },
)
