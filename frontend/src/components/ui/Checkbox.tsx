import { forwardRef, useId, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  description?: string
  containerClassName?: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { label, description, id, className, containerClassName, ...props },
    ref,
  ) {
    const generatedId = useId()
    const checkboxId = id ?? generatedId

    return (
      <div className={cn('flex items-start gap-2.5', containerClassName)}>
        <input
          ref={ref}
          id={checkboxId}
          type="checkbox"
          className={cn(
            'mt-0.5 size-4 shrink-0 cursor-pointer rounded border-border accent-primary',
            className,
          )}
          {...props}
        />

        <div className="min-w-0">
          <label
            htmlFor={checkboxId}
            className="cursor-pointer text-sm font-medium text-foreground"
          >
            {label}
          </label>
          {description ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      </div>
    )
  },
)
