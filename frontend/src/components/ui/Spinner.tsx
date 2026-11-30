import { CircleNotch } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

interface SpinnerProps {
  className?: string
  label?: string
}

export function Spinner({ className, label = 'Loading' }: SpinnerProps) {
  return (
    <CircleNotch
      role="status"
      aria-label={label}
      className={cn('size-5 animate-spin', className)}
    />
  )
}
