import type { ReactNode } from 'react'
import {
  CheckCircle,
  Info,
  Warning,
  WarningCircle,
} from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

const variants = {
  info: {
    className: 'border-primary/20 bg-primary-soft text-primary-soft-foreground',
    icon: Info,
  },
  success: {
    className:
      'border-success/25 bg-success-soft text-success-soft-foreground',
    icon: CheckCircle,
  },
  warning: {
    className:
      'border-warning/25 bg-warning-soft text-warning-soft-foreground',
    icon: Warning,
  },
  error: {
    className:
      'border-destructive/25 bg-destructive-soft text-destructive-soft-foreground',
    icon: WarningCircle,
  },
} as const

export type AlertVariant = keyof typeof variants

interface AlertProps {
  title?: string
  children: ReactNode
  variant?: AlertVariant
  className?: string
}

export function Alert({
  title,
  children,
  variant = 'info',
  className,
}: AlertProps) {
  const config = variants[variant]
  const Icon = config.icon

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-xl border p-4 text-sm',
        config.className,
        className,
      )}
    >
      <Icon
        weight="fill"
        className="mt-0.5 size-5 shrink-0"
        aria-hidden="true"
      />
      <div className="min-w-0">
        {title ? <p className="font-bold">{title}</p> : null}
        <div className={cn(title && 'mt-0.5', 'opacity-90')}>{children}</div>
      </div>
    </div>
  )
}
