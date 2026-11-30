import { Link } from 'react-router-dom'
import { Compass } from '@phosphor-icons/react'
import { buttonStyles } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Logo } from '@/components/layout/Logo'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page not found')

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="flex h-16 items-center px-4 sm:px-6 lg:px-8">
        <Logo />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          <EmptyState
            icon={
              <Compass
                weight="duotone"
                className="size-7"
                aria-hidden="true"
              />
            }
            title="This page does not exist"
            description="The link may be broken, or the page may have moved. Head back to the dashboard or explore the catalog."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/dashboard" className={buttonStyles()}>
                  Go to dashboard
                </Link>
                <Link
                  to="/catalog"
                  className={buttonStyles({ variant: 'outline' })}
                >
                  Browse catalog
                </Link>
              </div>
            }
          />
        </div>
      </main>
    </div>
  )
}
