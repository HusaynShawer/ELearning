import { List } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'
import { UserMenu } from '@/components/layout/UserMenu'
import { getPrimaryRole } from '@/types/auth'

interface TopbarProps {
  onOpenMenu: () => void
}

export function Topbar({ onOpenMenu }: TopbarProps) {
  const { user } = useAuth()
  const role = getPrimaryRole(user?.roles ?? []) ?? 'Student'

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <List className="size-5" aria-hidden="true" />
        </Button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-muted-foreground">
            Welcome back
          </p>
          <p className="truncate text-sm font-bold text-foreground">
            {user?.userName}
          </p>
        </div>

        <Badge variant="primary" className="hidden sm:inline-flex">
          {role}
        </Badge>

        <UserMenu />
      </div>
    </header>
  )
}
