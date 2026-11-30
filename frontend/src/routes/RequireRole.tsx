import { Outlet } from 'react-router-dom'
import { ForbiddenPage } from '@/features/errors/ForbiddenPage'
import { useAuth } from '@/contexts/AuthContext'
import type { Role } from '@/types/auth'

interface RequireRoleProps {
  roles: Role[]
}

export function RequireRole({ roles }: RequireRoleProps) {
  const { user } = useAuth()

  const allowed =
    user?.roles.some((role) => roles.includes(role)) ?? false

  if (!allowed) {
    return <ForbiddenPage />
  }

  return <Outlet />
}
