import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import { Spinner } from '@/components/ui/Spinner'

const variantClasses = {
  primary:
    'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-hover',
  accent:
    'bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-hover',
  secondary:
    'bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft/70',
  outline:
    'border border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted',
  ghost: 'text-foreground hover:bg-muted',
  danger:
    'bg-destructive text-on-destructive hover:bg-destructive/90',
} as const

const sizeClasses = {
  sm: 'h-9 gap-1.5 px-3 text-sm',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-12 gap-2.5 px-6 text-base',
} as const

type ButtonVariant = keyof typeof variantClasses
type ButtonSize = keyof typeof sizeClasses

interface StyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  className?: string
}

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: StyleOptions = {}) {
  return cn(
    'inline-flex cursor-pointer items-center justify-center rounded-xl font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-60',
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && 'w-full',
    className,
  )
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  fullWidth?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      className,
      children,
      disabled,
      type = 'button',
      ...props
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={buttonStyles({ variant, size, fullWidth, className })}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        {...props}
      >
        {isLoading ? (
          <Spinner
            className={cn(size === 'sm' ? 'size-4' : 'size-5')}
            label="Working"
          />
        ) : leftIcon ? (
          <span aria-hidden="true" className="shrink-0">
            {leftIcon}
          </span>
        ) : null}

        {children}

        {!isLoading && rightIcon ? (
          <span aria-hidden="true" className="shrink-0">
            {rightIcon}
          </span>
        ) : null}
      </button>
    )
  },
)
