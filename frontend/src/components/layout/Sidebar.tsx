import { NavLink } from 'react-router-dom'
import { X } from '@phosphor-icons/react'
import { Avatar } from '@/components/ui/Avatar'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/cn'
import { Logo } from '@/components/layout/Logo'
import { getNavigation } from '@/components/layout/navigation'
import { getPrimaryRole } from '@/types/auth'

interface SidebarProps {
  className?: string
  onNavigate?: () => void
  onClose?: () => void
}

export function Sidebar({ className, onNavigate, onClose }: SidebarProps) {
  const { user } = useAuth()
  const primaryRole = getPrimaryRole(user?.roles ?? [])
  const groups = getNavigation(primaryRole)
  const role = primaryRole ?? 'Student'

  return (
    <aside
      className={cn(
        'flex h-dvh w-72 flex-col bg-sidebar text-sidebar-foreground',
        className,
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-5">
        <Logo to="/dashboard" tone="inverse" />

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-lg p-2 text-sidebar-muted transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Main navigation"
        className="flex-1 overflow-y-auto px-3 py-5"
      >
        {groups.map((group, groupIndex) => (
          <div
            key={group.title ?? `group-${groupIndex}`}
            className="mb-6 last:mb-0"
          >
            {group.title ? (
              <p className="mb-2 px-3 text-[11px] font-bold tracking-[0.18em] text-sidebar-muted uppercase">
                {group.title}
              </p>
            ) : null}

            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon

                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                          isActive
                            ? 'bg-sidebar-active text-white'
                            : 'text-sidebar-foreground/80 hover:bg-white/5 hover:text-white',
                        )
                      }
                    >
                      <Icon
                        weight="regular"
                        className="size-5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <Avatar name={user?.userName ?? 'User'} size="sm" />

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {user?.userName ?? 'Guest'}
            </p>
            <p className="truncate text-xs text-sidebar-muted">
              {user?.email}
            </p>
          </div>
        </div>

        <span className="mt-3 inline-flex items-center rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-sidebar-foreground">
          {role}
        </span>
      </div>
    </aside>
  )
}
