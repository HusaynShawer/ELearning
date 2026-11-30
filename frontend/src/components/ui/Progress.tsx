import { cn } from '@/lib/cn'

interface ProgressProps {
  value: number
  max?: number
  label?: string
  className?: string
}

export function Progress({
  value,
  max = 100,
  label,
  className,
}: ProgressProps) {
  const percent =
    max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0

  return (
    <div className={cn('space-y-1.5', className)}>
      {label ? (
        <div className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
          <span>{label}</span>
          <span>{percent}%</span>
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={label ?? 'Progress'}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
