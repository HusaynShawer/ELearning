import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { WarningCircle } from '@phosphor-icons/react'
import { Alert } from '@/components/ui/Alert'
import { buttonStyles } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { PageHeader } from '@/components/layout/PageHeader'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

interface UnavailablePageProps {
  title: string
  description: string
  icon: ReactNode
  missing: string[]
}

export function UnavailablePage({
  title,
  description,
  icon,
  missing,
}: UnavailablePageProps) {
  useDocumentTitle(title)

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Backend gap" title={title} description={description} />

      <Card>
        <CardContent className="pt-5 sm:pt-6">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-soft-foreground">
              {icon}
            </span>

            <div className="min-w-0">
              <h2 className="text-base font-bold text-foreground">
                What the API is missing
              </h2>
              <ul className="mt-3 space-y-2">
                {missing.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <WarningCircle
                      weight="fill"
                      className="mt-0.5 size-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Alert
            variant="warning"
            className="mt-5"
            title="This feature is intentionally not faked"
          >
            The frontend only calls endpoints that exist in the backend. Add
            these endpoints first, then this page can become a real workflow.
          </Alert>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/catalog" className={buttonStyles({ size: 'sm' })}>
              Browse the catalog
            </Link>
            <Link
              to="/my-learning"
              className={buttonStyles({ variant: 'outline', size: 'sm' })}
            >
              My learning
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
