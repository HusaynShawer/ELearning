import { Link } from 'react-router-dom'
import { LockSimple } from '@phosphor-icons/react'
import { buttonStyles } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function ForbiddenPage() {
  useDocumentTitle('Access denied')

  return (
    <div className="animate-fade-up">
      <EmptyState
        icon={
          <LockSimple
            weight="duotone"
            className="size-7"
            aria-hidden="true"
          />
        }
        title="You do not have access to this area"
        description="Your account does not include the role required for this page. If you believe this is a mistake, contact an administrator."
        action={
          <Link
            to="/dashboard"
            className={buttonStyles({ variant: 'outline' })}
          >
            Back to dashboard
          </Link>
        }
      />
    </div>
  )
}
