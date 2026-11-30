import { Spinner } from '@/components/ui/Spinner'

export function LoadingScreen({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
      <Spinner className="size-6 text-primary" label={label} />
      <p>{label}</p>
    </div>
  )
}
