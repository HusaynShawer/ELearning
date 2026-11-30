import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  CheckCircle,
  Info,
  WarningCircle,
  X,
} from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastInput {
  title: string
  description?: string
  variant?: ToastVariant
}

interface ToastRecord extends Required<Pick<ToastInput, 'title'>> {
  id: string
  description?: string
  variant: ToastVariant
}

interface ToastContextValue {
  toast: (input: ToastInput) => void
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const variantStyles: Record<ToastVariant, string> = {
  success: 'border-success/30 bg-success-soft text-success-soft-foreground',
  error:
    'border-destructive/30 bg-destructive-soft text-destructive-soft-foreground',
  info: 'border-primary/20 bg-primary-soft text-primary-soft-foreground',
}

const variantIcons = {
  success: CheckCircle,
  error: WarningCircle,
  info: Info,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`

      const record: ToastRecord = {
        id,
        title: input.title,
        description: input.description,
        variant: input.variant ?? 'info',
      }

      setToasts((current) => [...current, record])
      window.setTimeout(() => dismiss(id), 5500)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-sm"
      >
        {toasts.map((item) => {
          const Icon = variantIcons[item.variant]

          return (
            <div
              key={item.id}
              className={cn(
                'pointer-events-auto flex w-full items-start gap-3 rounded-xl border p-4 shadow-sm',
                variantStyles[item.variant],
              )}
            >
              <Icon
                weight="fill"
                className="mt-0.5 size-5 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 text-sm opacity-90">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-lg p-1 transition-colors hover:bg-black/5"
                aria-label="Dismiss notification"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used inside a ToastProvider.')
  }
  return context
}
