import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const variantClasses = {
  neutral: 'bg-muted text-muted-foreground',
  primary: 'bg-primary-soft text-primary-soft-foreground',
  accent: 'bg-accent-soft text-accent-soft-foreground',
  success: 'bg-success-soft text-success-soft-foreground',
  danger: 'bg-destructive-soft text-destructive-soft-foreground',
  outline: 'border border-border bg-transparent text-foreground',
} as const

export type BadgeVariant = keyof typeof variantClasses

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export function Badge({
  variant = 'neutral',
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  )
}
