import { WarningCircle } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { getErrorMessage } from '@/lib/errors'
import { cn } from '@/lib/cn'

interface ErrorStateProps {
  title?: string
  error?: unknown
  onRetry?: () => void
  retryLabel?: string
  className?: string
}

export function ErrorState({
  title = 'Could not load this page',
  error,
  onRetry,
  retryLabel = 'Try again',
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-card border border-destructive/20 bg-card px-6 py-14 text-center',
        className,
      )}
    >
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-destructive-soft text-destructive-soft-foreground">
        <WarningCircle
          weight="fill"
          className="size-7"
          aria-hidden="true"
        />
      </div>

      <h2 className="text-base font-bold text-foreground">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        {getErrorMessage(error)}
      </p>

      {onRetry ? (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  )
}
