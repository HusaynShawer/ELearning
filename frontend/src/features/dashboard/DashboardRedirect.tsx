import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Roles } from '@/types/auth'

export function DashboardRedirect() {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.roles.includes(Roles.Admin)) {
    return <Navigate to="/admin" replace />
  }

  if (user.roles.includes(Roles.Instructor)) {
    return <Navigate to="/instructor" replace />
  }

  return <Navigate to="/my-learning" replace />
}
