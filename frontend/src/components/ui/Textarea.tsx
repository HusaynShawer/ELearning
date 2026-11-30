import {
  forwardRef,
  useId,
  type TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/cn'

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  hint?: string
  error?: string
  containerClassName?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      label,
      hint,
      error,
      id,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) {
    const generatedId = useId()
    const textareaId = id ?? generatedId
    const describedBy = error
      ? `${textareaId}-error`
      : hint
        ? `${textareaId}-hint`
        : undefined

    return (
      <div className={cn('space-y-1.5', containerClassName)}>
        {label ? (
          <label
            htmlFor={textareaId}
            className="block text-sm font-semibold text-foreground"
          >
            {label}
          </label>
        ) : null}

        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-28 w-full rounded-xl border bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70',
            error
              ? 'border-destructive'
              : 'border-border hover:border-primary/40',
            className,
          )}
          {...props}
        />

        {hint && !error ? (
          <p
            id={`${textareaId}-hint`}
            className="text-xs text-muted-foreground"
          >
            {hint}
          </p>
        ) : null}

        {error ? (
          <p
            id={`${textareaId}-error`}
            className="text-xs font-medium text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>
    )
  },
)
